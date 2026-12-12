"use client";
import type { IntegrationStatus } from "@/lib/integrations-status";
import { useAdminLocale } from "@/lib/hooks/use-admin-locale";

export function IntegrationsStatusCard({ integrations }: { integrations: IntegrationStatus[] }) {
  const [locale] = useAdminLocale();
  const isEn = locale === "en";

  return (
    <div className="bg-white rounded-xl border border-ink-100 p-5">
      <h2 className="font-bold text-ink-900 mb-1">{isEn ? "System Integrations" : "सिस्टम इंटीग्रेशन"}</h2>
      <p className="text-xs text-ink-500 mb-4">
        {isEn
          ? "These features depend on server-level credentials and cannot be edited from here."
          : "ये सुविधाएँ सर्वर-स्तर की क्रेडेंशियल्स पर निर्भर हैं और यहाँ से संपादित नहीं की जा सकतीं।"}
      </p>
      <div className="space-y-3">
        {integrations.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-lg border border-ink-100">
            <div>
              <div className="text-sm font-semibold text-ink-900">{isEn ? item.labelEn : item.label}</div>
              <div className="text-xs text-ink-500 mt-0.5">{isEn ? item.descriptionEn : item.description}</div>
            </div>
            {item.configured ? (
              <span className="shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                {isEn ? "Active" : "सक्रिय"}
              </span>
            ) : (
              <span className="shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                {isEn ? "Not set up — contact developer" : "सेटअप नहीं — डेवलपर से संपर्क करें"}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
