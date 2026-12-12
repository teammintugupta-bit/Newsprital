import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "विज्ञापन दें" };

export default async function AdvertisePage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  return (
    <DocPage title="हमारे साथ विज्ञापन दें" subtitle="हिंदी भाषी पाठकों तक अपनी पहुँच बढ़ाएँ।">
      <p>
        हिंदी समाचार होमपेज, श्रेणी पृष्ठों और लेख पृष्ठों पर विज्ञापन स्थान उपलब्ध कराता है। हमारे
        पाठक राजनीति, व्यापार, खेल, मनोरंजन, तकनीक और जीवनशैली में सक्रिय रुचि रखते हैं।
      </p>
      <h2>विज्ञापन विकल्प</h2>
      <p>होमपेज बैनर, साइडबार विज्ञापन और श्रेणी-विशिष्ट प्रायोजन सहित कई प्रारूप उपलब्ध हैं।</p>
      <h2>संपर्क करें</h2>
      <p>
        दरें और उपलब्धता जानने के लिए{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a> पर
        लिखें।
      </p>
    </DocPage>
  );
}
