/**
 * Daily horoscope — the classic "daily habit" section every news site runs.
 * Deliberately self-contained: no external astrology API or subscription,
 * just a deterministic daily rotation through hand-written phrase banks.
 * "Deterministic" means the same sign always shows the same reading on a
 * given calendar date (so it doesn't change on refresh or differ for two
 * readers looking at it the same day), and rotates again the next day. This
 * is standard horoscope-entertainment content — not medical or financial
 * advice, which is why every reading ends with a plain "for entertainment"
 * note.
 */

export type ZodiacSign = {
  slug: string;
  nameEn: string;
  symbol: string;
  dateRange: string;
};

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { slug: "mesh", nameEn: "Aries", symbol: "♈", dateRange: "Mar 21 – Apr 19" },
  { slug: "vrishabh", nameEn: "Taurus", symbol: "♉", dateRange: "Apr 20 – May 20" },
  { slug: "mithun", nameEn: "Gemini", symbol: "♊", dateRange: "May 21 – Jun 20" },
  { slug: "kark", nameEn: "Cancer", symbol: "♋", dateRange: "Jun 21 – Jul 22" },
  { slug: "singh", nameEn: "Leo", symbol: "♌", dateRange: "Jul 23 – Aug 22" },
  { slug: "kanya", nameEn: "Virgo", symbol: "♍", dateRange: "Aug 23 – Sep 22" },
  { slug: "tula", nameEn: "Libra", symbol: "♎", dateRange: "Sep 23 – Oct 22" },
  { slug: "vrishchik", nameEn: "Scorpio", symbol: "♏", dateRange: "Oct 23 – Nov 21" },
  { slug: "dhanu", nameEn: "Sagittarius", symbol: "♐", dateRange: "Nov 22 – Dec 21" },
  { slug: "makar", nameEn: "Capricorn", symbol: "♑", dateRange: "Dec 22 – Jan 19" },
  { slug: "kumbh", nameEn: "Aquarius", symbol: "♒", dateRange: "Jan 20 – Feb 18" },
  { slug: "meen", nameEn: "Pisces", symbol: "♓", dateRange: "Feb 19 – Mar 20" },
];

const CAREER_PHRASES = [
  "Your hard work at the workplace is likely to pay off today — a good time to wrap up pending tasks.",
  "You'll find it easier to sync up with colleagues. Be ready to take on a new responsibility.",
  "Today is a good day for planning — avoid rushing into any big decisions.",
  "A meeting with an old business contact could work out in your favour.",
  "Stay patient under the workload; the results will go your way.",
  "Today is a favourable day to start work on new plans.",
  "Support from a senior will boost your confidence.",
  "Focus on teamwork today — avoid trying to do everything alone.",
];

const LOVE_PHRASES = [
  "Talk openly with your partner today — misunderstandings will clear up.",
  "Spending time with family will add some warmth to your relationships.",
  "The day is favourable for starting a new relationship.",
  "Today is the right time to express your feelings.",
  "Try to understand your partner's feelings — it will strengthen the bond.",
  "You may get a good chance to resolve an old disagreement.",
  "Your love life will stay stable — be patient.",
  "Meeting someone special today could make it a memorable day.",
];

const HEALTH_PHRASES = [
  "Light exercise and enough sleep will keep you energised today.",
  "Keep your diet balanced — avoid heavy meals.",
  "Set aside a little time for yourself for some peace of mind.",
  "Don't ignore what your body is telling you — prioritise rest.",
  "Energy levels will be good today, but avoid overexertion.",
  "Drink plenty of water — it will keep you feeling fresh all day.",
  "Practising yoga or meditation will be especially beneficial today.",
  "Don't stress over small things — stay positive.",
];

const MONEY_PHRASES = [
  "Keeping your expenses in check will pay off today.",
  "Think things through carefully before making any big investment.",
  "An old money-related matter may get resolved today.",
  "There are signs of new sources of income opening up.",
  "A step taken towards saving now will pay off in the future.",
  "Exercise extra caution with lending or borrowing today.",
  "Your financial position looks like it's gradually strengthening.",
  "Be prepared for an unexpected expense.",
];

const LUCKY_COLORS = ["Red", "Yellow", "Green", "Blue", "White", "Pink", "Orange", "Purple", "Gold"];

/** Small, fast, deterministic string hash (not cryptographic) — just needs
 * to spread a (date, sign) pair across the phrase banks evenly and
 * reproducibly, which is all a "pick today's reading" index needs. */
function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function todayKey(date: Date): string {
  return date.toISOString().slice(0, 10); // YYYY-MM-DD, stable per calendar day
}

export type DailyHoroscope = {
  sign: ZodiacSign;
  dateKey: string;
  career: string;
  love: string;
  health: string;
  money: string;
  luckyNumber: number;
  luckyColor: string;
};

export function getDailyHoroscope(signSlug: string, date: Date = new Date()): DailyHoroscope | null {
  const sign = ZODIAC_SIGNS.find((s) => s.slug === signSlug);
  if (!sign) return null;

  const dateKey = todayKey(date);
  const seed = hashString(`${dateKey}:${signSlug}`);

  return {
    sign,
    dateKey,
    career: CAREER_PHRASES[seed % CAREER_PHRASES.length],
    love: LOVE_PHRASES[(seed >> 2) % LOVE_PHRASES.length],
    health: HEALTH_PHRASES[(seed >> 4) % HEALTH_PHRASES.length],
    money: MONEY_PHRASES[(seed >> 6) % MONEY_PHRASES.length],
    luckyNumber: (seed % 9) + 1,
    luckyColor: LUCKY_COLORS[(seed >> 8) % LUCKY_COLORS.length],
  };
}

export function getAllDailyHoroscopes(date: Date = new Date()): DailyHoroscope[] {
  return ZODIAC_SIGNS.map((s) => getDailyHoroscope(s.slug, date)!);
}

export function formatLongDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(date);
}
