/** Hand-written (not machine-translated) English strings for the public
 * site's fixed UI chrome — header/footer labels, buttons — looked up by the
 * exact Hindi string used in the JSX. Kept as a plain dictionary rather than
 * routing every nav label through the live-translation API: these are a
 * small, fixed set, and a hardcoded translation is both instant and more
 * reliable than a machine translation call for short UI labels. Article
 * titles/excerpts/content and other reader-authored text are NOT in here —
 * those go through /api/translate instead, see ArticleTranslate. */
export const SITE_DICTIONARY: Record<string, string> = {
  // Header
  "होम": "Home",
  "वीडियो": "Videos",
  "फोटो गैलरी": "Photo Gallery",
  "राशिफल": "Horoscope",
  "लॉगिन": "Log in",
  "खोजें": "Search",
  "बुकमार्क": "Bookmarks",
  "लॉगआउट": "Log out",
  // Footer
  "श्रेणियां": "Categories",
  "कंपनी": "Company",
  "कानूनी": "Legal",
  "हमारे बारे में": "About Us",
  "संपर्क करें": "Contact",
  "करियर": "Careers",
  "विज्ञापन दें": "Advertise",
  "गोपनीयता नीति": "Privacy Policy",
  "नियम व शर्तें": "Terms & Conditions",
  "सुधार नीति": "Corrections Policy",
  "विश्वसनीयता व मानक": "Trust & Standards",
  "सच्ची खबर, सही समय पर। विश्वसनीय पत्रकारिता के साथ भारत और दुनिया की हर बड़ी खबर।":
    "True news, on time. Every major story from India and the world, with trustworthy journalism.",
  "सर्वाधिकार सुरक्षित।": "All rights reserved.",
  // Common section headings / buttons used across pages
  "ट्रेंडिंग": "Trending",
  "ताज़ा खबरें": "Latest News",
  "संपादकीय": "Editorials",
  "सबसे ज्यादा देखी गई": "Most Visited",
  "सबसे वायरल": "Most Viral",
  "अभी चर्चा में": "In the News Now",
  "और पढ़ें": "Read more",
  "साझा करें": "Share",
  "टिप्पणियाँ": "Comments",
  "संबंधित खबरें": "Related News",
  "कुल पाठक": "Total Readers",
  // Gold/silver ticker
  "सोना": "Gold",
  "चांदी": "Silver",
  "ग्राम": "g",
  "किलो": "kg",
  "सोना-चांदी भाव": "Gold-Silver Rate",
  "अंतरराष्ट्रीय हाजिर भाव पर आधारित अनुमान · GST व मेकिंग चार्ज शामिल नहीं":
    "Estimate based on international spot rate · excludes GST & making charges",
};

/** Looks up an exact Hindi chrome string; falls back to the original text
 * (rather than throwing or showing blank) for anything not yet catalogued,
 * since this only covers fixed UI labels. */
export function siteT(locale: "hi" | "en", hiText: string): string {
  if (locale === "hi") return hiText;
  return SITE_DICTIONARY[hiText] ?? hiText;
}
