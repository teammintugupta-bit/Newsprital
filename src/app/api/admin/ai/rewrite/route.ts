import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import type { RoleSlug } from "@/lib/auth/permissions";

export type RewriteStyle = "formal" | "conversational" | "concise" | "simple_english";

const STYLE_INSTRUCTIONS: Record<RewriteStyle, string> = {
  formal:
    "Rewrite the given English news text in a formal, professional AP/Reuters-style register — tight, neutral, " +
    "factual, editorially polished. Fix any awkward phrasing, tighten the wording, keep it neutral and factual, " +
    "and do not add facts that are not in the original text.",
  conversational:
    "Rewrite the given text in a more conversational, easy-to-read tone, as if explaining the story to a friend, " +
    "while staying accurate and professional. Keep sentences natural and engaging without becoming casual slang.",
  concise:
    "Tighten and shorten the given text — cut filler words, redundancy, and hedging, while keeping every fact. " +
    "Aim for crisp, scannable news-style prose with no loss of meaning.",
  simple_english:
    "Rewrite the given text in simple, plain English — short sentences, common everyday words — suitable for a " +
    "broad general audience and readers for whom English may be a second language. Keep all facts intact.",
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
      { error: "AI style assistant isn't set up yet. Please contact the developer." },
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
          "You are a news-editing assistant for an English-language news website. You rewrite article text into a " +
          "requested style register without changing its facts, meaning, or structure. " +
          STYLE_INSTRUCTIONS[style] +
          htmlNote +
          " Reply with ONLY the rewritten text — no preamble, no explanation, no markdown code fences.",
        messages: [{ role: "user", content: text }],
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Anthropic rewrite API error", res.status, errText);
      return NextResponse.json({ error: "The AI service didn't respond. Please try again later." }, { status: 502 });
    }

    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const rewritten = data.content?.find((c) => c.type === "text")?.text?.trim();
    if (!rewritten) {
      return NextResponse.json({ error: "Empty response" }, { status: 502 });
    }

    return NextResponse.json({ text: rewritten });
  } catch (err) {
    console.error("Rewrite request failed", err);
    return NextResponse.json({ error: "Couldn't connect to the AI service." }, { status: 502 });
  }
}
