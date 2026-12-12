import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "सुधार नीति" };

export default async function CorrectionsPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  return (
    <DocPage title="सुधार नीति" subtitle="सटीकता हमारी सर्वोच्च प्राथमिकता है।">
      <p>
        हम सही और सटीक खबरें देने का हर संभव प्रयास करते हैं। बावजूद इसके, अगर हमारे किसी प्रकाशित लेख
        में कोई तथ्यात्मक त्रुटि पाई जाती है, तो हम उसे जल्द से जल्द सुधारने के लिए प्रतिबद्ध हैं।
      </p>
      <h2>त्रुटि की सूचना कैसे दें</h2>
      <p>
        यदि आपको किसी लेख में कोई गलती नज़र आती है, तो कृपया लेख का लिंक और त्रुटि का विवरण देकर{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a> पर
        हमें लिखें।
      </p>
      <h2>सुधार की प्रक्रिया</h2>
      <p>
        पुष्टि होने पर, हम संबंधित लेख को अपडेट करेंगे और जहाँ उचित हो, लेख के अंत में एक स्पष्ट सुधार
        नोट जोड़ेंगे जिसमें बताया जाएगा कि क्या बदला गया।
      </p>
      <h2>सिंडिकेटेड/बाहरी समाचार</h2>
      <p>
        बाहरी स्रोतों से लिए गए समाचार आइटम में त्रुटि की स्थिति में, हम आपको मूल प्रकाशक से संपर्क करने
        की भी सलाह देते हैं, क्योंकि वह सामग्री उन्हीं की है।
      </p>
    </DocPage>
  );
}
