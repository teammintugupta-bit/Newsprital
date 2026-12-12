/**
 * Dynamic route params containing non-ASCII (Devanagari) characters can
 * arrive still percent-encoded from the router in some runtimes. Decoding
 * an already-decoded string is a safe no-op, so always pass slugs through
 * this helper before using them in a DB lookup.
 */
export function decodeSlug(raw: string): string {
  try {
    // Repeatedly decode in case of double-encoding, bounded to avoid loops.
    let value = raw;
    for (let i = 0; i < 3; i++) {
      if (!/%[0-9A-Fa-f]{2}/.test(value)) break;
      const decoded = decodeURIComponent(value);
      if (decoded === value) break;
      value = decoded;
    }
    return value;
  } catch {
    return raw;
  }
}
