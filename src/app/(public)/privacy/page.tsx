import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "गोपनीयता नीति" };

export default async function PrivacyPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  return (
    <DocPage title="गोपनीयता नीति" subtitle={`अंतिम अद्यतन: ${new Date().toLocaleDateString("hi-IN", { year: "numeric", month: "long" })}`}>
      <p>
        हिंदी समाचार (&quot;हम&quot;, &quot;हमारा&quot;) आपकी गोपनीयता का सम्मान करता है। यह नीति बताती है कि
        जब आप हमारी वेबसाइट का उपयोग करते हैं तो हम किस तरह की जानकारी एकत्र करते हैं और उसका उपयोग कैसे करते हैं।
      </p>
      <h2>हम क्या एकत्र करते हैं</h2>
      <p>
        यदि आप खाता बनाते हैं तो आपका नाम और ईमेल पता संग्रहीत किया जाता है। हम वेबसाइट के उपयोग से जुड़ी
        सामान्य, गैर-व्यक्तिगत जानकारी (जैसे ब्राउज़र प्रकार, डिवाइस और पेज व्यू) भी एकत्र कर सकते हैं ताकि
        साइट को बेहतर बनाया जा सके।
      </p>
      <h2>कुकीज़</h2>
      <p>
        वेबसाइट आपकी थीम प्राथमिकता (लाइट/डार्क मोड) जैसी सेटिंग्स याद रखने के लिए आपके ब्राउज़र के लोकल
        स्टोरेज का उपयोग करती है। हम किसी तीसरे पक्ष के विज्ञापन-ट्रैकिंग कुकीज़ का उपयोग नहीं करते।
      </p>
      <h2>बाहरी समाचार स्रोत</h2>
      <p>
        होमपेज और श्रेणी पृष्ठों पर दिखाई गई कुछ खबरें सार्वजनिक RSS फ़ीड के माध्यम से अन्य समाचार संस्थानों
        से सिंडिकेट की जाती हैं। ऐसी खबरों पर क्लिक करने पर आप मूल स्रोत की वेबसाइट पर जाते हैं, जिसकी
        अपनी अलग गोपनीयता नीति हो सकती है।
      </p>
      <h2>डेटा साझा करना</h2>
      <p>हम आपकी व्यक्तिगत जानकारी किसी तीसरे पक्ष को नहीं बेचते।</p>
      <h2>संपर्क</h2>
      <p>
        गोपनीयता संबंधी किसी भी प्रश्न के लिए{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a> पर लिखें।
      </p>
    </DocPage>
  );
}
