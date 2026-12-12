import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";
import { ShieldCheck, BadgeCheck, FileCheck2, UserCheck } from "lucide-react";

export const metadata: Metadata = { title: "विश्वसनीयता व मानक" };

export default async function TrustPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";
  const authorName = settings.author_name || "रामकुमार गुप्ता";

  const badges = [
    {
      icon: ShieldCheck,
      title: "HTTPS से सुरक्षित",
      desc: "यह पूरी साइट एन्क्रिप्टेड कनेक्शन (HTTPS) पर चलती है — आपके ब्राउज़र के एड्रेस बार में लॉक आइकन देखें।",
    },
    {
      icon: UserCheck,
      title: "सार्वजनिक स्वामित्व",
      desc: "इस साइट का स्वामी/संस्थापक नाम व सोशल प्रोफ़ाइल सार्वजनिक रूप से दर्शाए गए हैं, गुमनाम नहीं।",
      href: "/about",
      linkLabel: "लेखक/स्वामी प्रोफ़ाइल देखें →",
    },
    {
      icon: FileCheck2,
      title: "सुधार नीति",
      desc: "कोई भी तथ्यात्मक त्रुटि सामने आने पर उसे सुधारने और सूचित करने की स्पष्ट, सार्वजनिक प्रक्रिया है।",
      href: "/corrections",
      linkLabel: "सुधार नीति पढ़ें →",
    },
    {
      icon: BadgeCheck,
      title: "स्रोत की जानकारी",
      desc: "सिंडिकेटेड/बाहरी समाचार आइटम पर उनके मूल स्रोत (जैसे BBC हिंदी, अमर उजाला) का नाम स्पष्ट रूप से दिखाया जाता है।",
    },
  ];

  return (
    <DocPage
      title="विश्वसनीयता व मानक"
      subtitle="हम क्या करते हैं, यह स्पष्ट रूप से बताना — बजाय किसी अस्पष्ट दावे के।"
    >
      <p>
        इंटरनेट पर कई साइटें भरोसा दिलाने के लिए बैज या प्रमाणन चिह्न दिखाती हैं जिनकी असल में कोई पुष्टि
        नहीं होती। हम इसके बजाय यह बताना बेहतर समझते हैं कि इस साइट पर वास्तव में क्या मौजूद है — ताकि आप
        खुद जाँच सकें।
      </p>

      <div className="grid sm:grid-cols-2 gap-4 not-prose my-6">
        {badges.map((b) => (
          <div key={b.title} className="rounded-xl border border-ink-100 p-4 flex gap-3">
            <b.icon className="w-6 h-6 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-ink-900 text-sm">{b.title}</div>
              <p className="text-xs text-ink-500 mt-1">{b.desc}</p>
              {b.href && (
                <Link href={b.href} className="text-xs font-semibold text-brand-600 hover:underline mt-1.5 inline-block">
                  {b.linkLabel}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      <h2>संपादकीय स्वतंत्रता</h2>
      <p>
        हमारी संपादकीय टीम विज्ञापन या किसी बाहरी प्रभाव से स्वतंत्र होकर समाचार का चयन व प्रकाशन करती है।
        लेख पर &ldquo;{authorName}&rdquo; या संबंधित लेखक का नाम स्पष्ट रूप से दर्शाया जाता है।
      </p>

      <h2>हम अभी क्या नहीं कहते</h2>
      <p>
        हम किसी सरकारी निकाय, प्रेस काउंसिल या तीसरे पक्ष की एजेंसी से औपचारिक पंजीकरण/प्रत्यायन (जैसे
        &ldquo;सरकार-प्रमाणित&rdquo; या किसी विशेष संस्था का आधिकारिक बैज) होने का दावा नहीं करते, जब तक वह वास्तव में
        पूरा न हो जाए। जैसे ही कोई ऐसा वास्तविक पंजीकरण पूरा होगा, हम उसे यहाँ स्पष्ट रूप से अपडेट करेंगे।
      </p>

      <h2>सवाल या शिकायत?</h2>
      <p>
        किसी भी लेख, नीति या इस पेज से जुड़े सवाल के लिए हमें{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a> पर लिखें।
      </p>
    </DocPage>
  );
}
