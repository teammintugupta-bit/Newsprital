import { Megaphone } from "lucide-react";
import { getSiteSettings } from "@/lib/data/site";

// A permanent, always-visible "advertise with us" promo strip for the
// homepage — distinct from <AdSlot>, which only renders real paid
// creatives and stays invisible when a placement has no active ad. This
// banner exists so the empty slots don't just look blank: it tells
// visitors/potential advertisers this space is for sale and how to reach
// the site's owner, instead of leaving nothing there at all.
export async function AdvertiseBanner() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  return (
    <div className="rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 px-6 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
      <div className="flex items-center gap-4">
        <div className="shrink-0 w-12 h-12 rounded-full bg-brand-600 text-white flex items-center justify-center">
          <Megaphone className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-ink-400 mb-0.5">विज्ञापन स्थान</p>
          <h3 className="font-display font-bold text-lg text-ink-900">यहाँ अपना विज्ञापन दिखाएं</h3>
          <p className="text-sm text-ink-500">
            हिंदी भाषी पाठकों तक अपनी पहुँच बढ़ाएँ — इस वेबसाइट पर विज्ञापन देने के लिए संचालक से संपर्क करें।
          </p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 shrink-0">
        <a
          href="/advertise"
          className="px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors"
        >
          विज्ञापन दें
        </a>
        <a
          href={`mailto:${email}`}
          className="px-5 py-2.5 rounded-lg border border-brand-300 text-brand-700 text-sm font-semibold hover:bg-brand-100 transition-colors"
        >
          {email}
        </a>
      </div>
    </div>
  );
}
