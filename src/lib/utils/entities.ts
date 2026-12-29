const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…",
};

/** Turns leftover HTML entities ("J&amp;K", "&#39;") in plain-text headlines
 * back into characters. Feeds and the translator sometimes encode twice, hence
 * the second pass. The result is plain text: render it escaped, as React does. */
export function decodeEntities(text: string): string {
  const once = (s: string) =>
    s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
      if (body[0] !== "#") return NAMED[body.toLowerCase()] ?? match;
      const code = body[1].toLowerCase() === "x" ? parseInt(body.slice(2), 16) : Number(body.slice(1));
      return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    });
  return once(once(text));
}
