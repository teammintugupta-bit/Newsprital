"use client";
import { useAdminLocale } from "@/lib/hooks/use-admin-locale";

export function StorageWarningBanner() {
  const [locale] = useAdminLocale();
  const isEn = locale === "en";

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 text-amber-900 text-sm px-4 py-3">
      {isEn
        ? "Permanent file storage (Vercel Blob) isn't set up yet, so uploaded files may disappear after the next deploy. Contact the developer to fix this permanently."
        : "स्थायी फ़ाइल स्टोरेज (Vercel Blob) अभी सेटअप नहीं है, इसलिए अपलोड की गई फ़ाइलें अगले डिप्लॉय के बाद गायब हो सकती हैं। इसे स्थायी रूप से ठीक करने के लिए डेवलपर से संपर्क करें।"}
    </div>
  );
}
