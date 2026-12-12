/**
 * Daily horoscope (राशिफल) — the classic "daily habit" section every Hindi
 * news site runs. Deliberately self-contained: no external astrology API or
 * subscription, just a deterministic daily rotation through hand-written
 * Hindi phrase banks. "Deterministic" means the same sign always shows the
 * same reading on a given calendar date (so it doesn't change on refresh or
 * differ for two readers looking at it the same day), and rotates again the
 * next day. This is standard horoscope-entertainment content, same genre as
 * what every Hindi newspaper publishes — not medical or financial advice,
 * which is why every reading ends with a plain "for entertainment" note.
 */

export type ZodiacSign = {
  slug: string;
  nameHi: string;
  nameEn: string;
  symbol: string;
  dateRangeHi: string;
};

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { slug: "mesh", nameHi: "मेष", nameEn: "Aries", symbol: "♈", dateRangeHi: "21 मार्च – 19 अप्रैल" },
  { slug: "vrishabh", nameHi: "वृषभ", nameEn: "Taurus", symbol: "♉", dateRangeHi: "20 अप्रैल – 20 मई" },
  { slug: "mithun", nameHi: "मिथुन", nameEn: "Gemini", symbol: "♊", dateRangeHi: "21 मई – 20 जून" },
  { slug: "kark", nameHi: "कर्क", nameEn: "Cancer", symbol: "♋", dateRangeHi: "21 जून – 22 जुलाई" },
  { slug: "singh", nameHi: "सिंह", nameEn: "Leo", symbol: "♌", dateRangeHi: "23 जुलाई – 22 अगस्त" },
  { slug: "kanya", nameHi: "कन्या", nameEn: "Virgo", symbol: "♍", dateRangeHi: "23 अगस्त – 22 सितंबर" },
  { slug: "tula", nameHi: "तुला", nameEn: "Libra", symbol: "♎", dateRangeHi: "23 सितंबर – 22 अक्टूबर" },
  { slug: "vrishchik", nameHi: "वृश्चिक", nameEn: "Scorpio", symbol: "♏", dateRangeHi: "23 अक्टूबर – 21 नवंबर" },
  { slug: "dhanu", nameHi: "धनु", nameEn: "Sagittarius", symbol: "♐", dateRangeHi: "22 नवंबर – 21 दिसंबर" },
  { slug: "makar", nameHi: "मकर", nameEn: "Capricorn", symbol: "♑", dateRangeHi: "22 दिसंबर – 19 जनवरी" },
  { slug: "kumbh", nameHi: "कुंभ", nameEn: "Aquarius", symbol: "♒", dateRangeHi: "20 जनवरी – 18 फ़रवरी" },
  { slug: "meen", nameHi: "मीन", nameEn: "Pisces", symbol: "♓", dateRangeHi: "19 फ़रवरी – 20 मार्च" },
];

const CAREER_PHRASES = [
  "आज कार्यक्षेत्र में आपकी मेहनत का फल मिलने की संभावना है। लंबित काम पूरे करने का अच्छा समय है।",
  "सहकर्मियों के साथ तालमेल बेहतर रहेगा। किसी नई जिम्मेदारी के लिए तैयार रहें।",
  "आज का दिन योजना बनाने के लिए उपयुक्त है, जल्दबाजी में कोई बड़ा फैसला लेने से बचें।",
  "व्यापार में किसी पुराने संपर्क से मुलाकात फायदेमंद हो सकती है।",
  "काम के बोझ के बीच धैर्य बनाए रखें, परिणाम आपके पक्ष में आएंगे।",
  "नई योजनाओं पर काम शुरू करने के लिए आज का दिन शुभ है।",
  "वरिष्ठों का सहयोग मिलेगा, जिससे आत्मविश्वास बढ़ेगा।",
  "आज टीम वर्क पर ध्यान दें, अकेले हर काम करने की कोशिश से बचें।",
];

const LOVE_PHRASES = [
  "आज अपने साथी से खुलकर बात करें, गलतफहमियां दूर होंगी।",
  "परिवार के साथ समय बिताने से रिश्तों में मिठास बढ़ेगी।",
  "किसी नए रिश्ते की शुरुआत के लिए दिन अनुकूल है।",
  "आज भावनाओं को व्यक्त करने का सही समय है।",
  "साथी की भावनाओं को समझने की कोशिश करें, संबंध मजबूत होंगे।",
  "पुराने मतभेद सुलझाने का अच्छा मौका मिल सकता है।",
  "प्रेम जीवन में स्थिरता बनी रहेगी, धैर्य रखें।",
  "आज किसी खास व्यक्ति से मुलाकात दिन को यादगार बना सकती है।",
];

const HEALTH_PHRASES = [
  "आज हल्का व्यायाम और पर्याप्त नींद आपको ऊर्जावान रखेगी।",
  "खान-पान में संतुलन बनाए रखें, ज्यादा भारी भोजन से बचें।",
  "मानसिक शांति के लिए थोड़ा समय अपने लिए निकालें।",
  "शरीर दे रहे संकेतों को नज़रअंदाज़ न करें, आराम को प्राथमिकता दें।",
  "आज ऊर्जा का स्तर अच्छा रहेगा, लेकिन अधिक परिश्रम से बचें।",
  "पानी अधिक मात्रा में पिएं, यह दिनभर तरोताज़ा रखेगा।",
  "योग या ध्यान का अभ्यास आज विशेष लाभकारी रहेगा।",
  "छोटी-छोटी बातों को लेकर तनाव न लें, सकारात्मक रहें।",
];

const MONEY_PHRASES = [
  "आज खर्चों पर नियंत्रण रखना फायदेमंद रहेगा।",
  "किसी बड़े निवेश से पहले अच्छी तरह सोच-विचार करें।",
  "पैसों से जुड़ा कोई पुराना मामला आज सुलझ सकता है।",
  "आमदनी के नए रास्ते खुलने के संकेत हैं।",
  "बचत की दिशा में उठाया गया कदम भविष्य में काम आएगा।",
  "उधार देने-लेने में आज विशेष सावधानी बरतें।",
  "आर्थिक स्थिति धीरे-धीरे मजबूत होती दिख रही है।",
  "किसी अप्रत्याशित खर्च के लिए तैयार रहें।",
];

const LUCKY_COLORS = ["लाल", "पीला", "हरा", "नीला", "सफ़ेद", "गुलाबी", "नारंगी", "बैंगनी", "सुनहरा"];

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

export function formatHindiDateLong(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("hi-IN", { day: "numeric", month: "long", year: "numeric" }).format(date);
}
