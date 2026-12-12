import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import type { RoleSlug } from "@/lib/auth/permissions";

export type RewriteStyle = "pure_hindi" | "hinglish" | "semi_english" | "professional";

const STYLE_INSTRUCTIONS: Record<RewriteStyle, string> = {
  pure_hindi:
    "Rewrite the given Hindi news text entirely in shuddh (pure, Sanskritised) Hindi, in Devanagari script only. " +
    "Replace common English loanwords with their standard Hindi equivalents wherever a natural Hindi word exists. " +
    "Keep proper nouns, place names, and terms with no real Hindi equivalent as-is.",
  hinglish:
    "Rewrite the given text in natural Hinglish, the way urban Indian readers actually speak and text each other: " +
    "a casual mix of Hindi and English, written in Roman (Latin) script, not Devanagari. " +
    "Keep it conversational and easy to scan, like a WhatsApp-forward or a popular Hinglish news app.",
  semi_english:
    "Rewrite the given text in Devanagari script, but keep common English words that Hindi news readers are used to " +
    "seeing in English (names of technology, international brands, common everyday English words) as English words " +
    "inside the Hindi sentence, rather than translating everything into pure Hindi. This is the normal register used " +
    "by most mainstream Hindi news sites and TV channels.",
  professional:
    "Rewrite the given text as a professional, editorially polished Hindi news article, in Devanagari script, in the " +
    "formal but readable register used by major Hindi newspapers and news channels (e.g. Dainik Jagran, Amar Ujala, " +
    "Aaj Tak). Tighten the wording, fix any awkward phrasing, keep it neutral and factual, and do not add facts that " +
    "are not in the original text.",
};

export async function POST(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!session?.user || !role || !["reporter", "editor", "administrator", "super-administrator"].includes(role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI भाषा सहायक अभी सेटअप नहीं है। कृपया डेवलपर से संपर्क करें।", errorEn: "AI language assistant isn't set up yet. Please contact the developer." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => null)) as { text?: string; style?: RewriteStyle; isHtml?: boolean } | null;
  const text = body?.text?.trim();
  const style = body?.style;
  if (!text || !style || !(style in STYLE_INSTRUCTIONS)) {
    return NextResponse.json({ error: "Missing text or style" }, { status: 400 });
  }
  // Keep requests bounded — this rewrites one article field at a time
  // (title, excerpt, or content), never an entire batch.
  if (text.length > 20000) {
    return NextResponse.json({ error: "Text too long" }, { status: 400 });
  }

  const htmlNote = body?.isHtml
    ? " The input is HTML — preserve the existing HTML tags and structure exactly, only rewriting the visible text inside them."
    : "";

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
        max_tokens: 4096,
        system:
          "You are a news-editing assistant for a Hindi news website. You rewrite article text into a requested " +
          "language register without changing its facts, meaning, or structure. " +
          STYLE_INSTRUCTIONS[style] +
          htmlNote +
          " Reply with ONLY the rewritten text — no preamble, no explanation, no markdown code fences.",
        messages: [{ role: "user", content: text }],
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Anthropic rewrite API error", res.status, errText);
      return NextResponse.json(
        { error: "AI सेवा से जवाब नहीं मिला। कृपया बाद में पुनः प्रयास करें।", errorEn: "The AI service didn't respond. Please try again later." },
        { status: 502 }
      );
    }

    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const rewritten = data.content?.find((c) => c.type === "text")?.text?.trim();
    if (!rewritten) {
      return NextResponse.json({ error: "Empty response" }, { status: 502 });
    }

    return NextResponse.json({ text: rewritten });
  } catch (err) {
    console.error("Rewrite request failed", err);
    return NextResponse.json(
      { error: "AI सेवा से कनेक्ट नहीं हो सका।", errorEn: "Couldn't connect to the AI service." },
      { status: 502 }
    );
  }
}
