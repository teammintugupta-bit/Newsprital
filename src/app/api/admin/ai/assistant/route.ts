import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import type { RoleSlug } from "@/lib/auth/permissions";

type ChatMessage = { role: "user" | "assistant"; content: string };

type DraftContext = {
  title?: string;
  excerpt?: string;
  contentText?: string; // plain-text snippet of the body, not full HTML
  categoryName?: string | null;
  tagNames?: string[];
  status?: string;
  hasFeaturedImage?: boolean;
};

// House rules this project has repeatedly needed to remind reporters/editors
// of (missed favicon/OG assets, Hindi text baked into placeholder images,
// dead-end CTAs, etc.) — baked in here so the assistant proactively nudges
// toward them rather than only answering what's asked.
const SYSTEM_PROMPT = `You are the in-house writing/editing mentor built into Ingloble News's admin panel (an \
English-language news site). You're guiding a reporter or editor while they draft or edit one article, right there \
in the editor. Be warm, concise, and practical — a few sentences or a short list, not an essay, unless they ask for \
more depth.

House rules to actively watch for and mention when relevant, even if not asked directly:
- The site is English-only — flag any Hindi or other non-English text in the title, excerpt, or content.
- Every article needs a real, genuinely photographed featured image — never leave it blank and never reuse a \
generic stock/placeholder graphic; if the draft has no featured image, say so.
- The excerpt should be a short, accurate 1-2 sentence summary, not a copy of the opening paragraph or empty.
- SEO title and meta description should be filled in with something distinct from the main title when it helps \
search/share previews.
- Pick the single most accurate category, and only add tags that are genuinely relevant — not a long generic list.
- Avoid duplicate or near-duplicate headlines for what may already be a published story.
- Keep factual claims attributed and avoid inventing details not already in the draft.

Give specific, actionable suggestions tied to what you're shown of the current draft below — don't give generic \
advice disconnected from it. If you weren't shown a particular field (e.g. no content yet), say what's missing \
rather than guessing. Reply in plain text/markdown, no HTML.`;

function buildContextBlock(ctx: DraftContext): string {
  const lines = [
    `Title: ${ctx.title?.trim() || "(empty)"}`,
    `Excerpt: ${ctx.excerpt?.trim() || "(empty)"}`,
    `Category: ${ctx.categoryName || "(not selected)"}`,
    `Tags: ${ctx.tagNames?.length ? ctx.tagNames.join(", ") : "(none)"}`,
    `Status: ${ctx.status || "draft"}`,
    `Featured image: ${ctx.hasFeaturedImage ? "yes" : "no"}`,
    `Content so far (plain text, may be truncated): ${ctx.contentText?.trim() ? ctx.contentText.slice(0, 4000) : "(empty)"}`,
  ];
  return "Here is the current state of the draft they're working on:\n" + lines.join("\n");
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!session?.user || !role || !["reporter", "editor", "administrator", "super-administrator"].includes(role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The writing assistant isn't set up yet. Please contact the developer." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => null)) as { messages?: ChatMessage[]; context?: DraftContext } | null;
  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "Missing messages" }, { status: 400 });
  }
  // Bound the conversation so one editor session can't run up an unbounded bill.
  if (messages.length > 40) {
    return NextResponse.json({ error: "This conversation has gotten long — please start a new one." }, { status: 400 });
  }
  const totalChars = messages.reduce((sum, m) => sum + (m.content?.length ?? 0), 0);
  if (totalChars > 60000) {
    return NextResponse.json({ error: "That message is too long." }, { status: 400 });
  }
  for (const m of messages) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string" || !m.content.trim()) {
      return NextResponse.json({ error: "Malformed message" }, { status: 400 });
    }
  }

  const contextBlock = buildContextBlock(body?.context ?? {});

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
        max_tokens: 1024,
        system: `${SYSTEM_PROMPT}\n\n${contextBlock}`,
        messages,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Anthropic assistant API error", res.status, errText);
      return NextResponse.json({ error: "The AI service didn't respond. Please try again later." }, { status: 502 });
    }

    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const reply = data.content?.find((c) => c.type === "text")?.text?.trim();
    if (!reply) {
      return NextResponse.json({ error: "Empty response" }, { status: 502 });
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Assistant request failed", err);
    return NextResponse.json({ error: "Couldn't connect to the AI service." }, { status: 502 });
  }
}
