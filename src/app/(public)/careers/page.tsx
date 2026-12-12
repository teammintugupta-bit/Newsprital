import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "करियर" };

export default async function CareersPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  return (
    <DocPage title="करियर" subtitle="हमारी टीम के साथ जुड़ें।">
      <p>
        हिंदी समाचार एक बढ़ता हुआ डिजिटल समाचार मंच है। अभी हमारे पास कोई निश्चित रिक्ति सूचीबद्ध नहीं है,
        लेकिन हम हमेशा प्रतिभाशाली रिपोर्टर, संपादक और कंटेंट क्रिएटर्स से जुड़ने के लिए उत्सुक रहते हैं।
      </p>
      <p>
        यदि आप हिंदी पत्रकारिता में रुचि रखते हैं और हमारे साथ काम करना चाहते हैं, तो अपना परिचय और
        कार्य-नमूना (यदि कोई हो) साथ लेकर{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a> पर
        लिखें। हम उपयुक्त अवसर उपलब्ध होने पर आपसे संपर्क करेंगे।
      </p>
    </DocPage>
  );
}
