import { getSiteSettings } from "@/lib/data/site";
import { SettingsForm } from "@/components/admin/settings-form";
import { getIntegrationStatuses } from "@/lib/integrations-status";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  const integrations = getIntegrationStatuses();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Site Settings</h1>
        <p className="text-sm text-ink-500">General configuration for हिंदी समाचार</p>
      </div>
      <SettingsForm
        initial={settings}
        fields={[
          { key: "site_name", label: "Site Name" },
          { key: "site_tagline", label: "Tagline" },
          { key: "contact_email", label: "Contact Email" },
          { key: "social_facebook", label: "Facebook URL" },
          { key: "social_twitter", label: "Twitter / X URL" },
          { key: "social_youtube", label: "YouTube URL" },
          { key: "articles_per_page", label: "Articles Per Page" },
          { key: "comments_enabled", label: "Comments Enabled", type: "checkbox" },
          { key: "maintenance_mode", label: "Maintenance Mode", type: "checkbox" },
        ]}
      />

      <div className="bg-white rounded-xl border border-ink-100 p-5">
        <h2 className="font-bold text-ink-900 mb-1">सिस्टम इंटीग्रेशन</h2>
        <p className="text-xs text-ink-500 mb-4">
          ये सुविधाएँ सर्वर-स्तर की क्रेडेंशियल्स पर निर्भर हैं और यहाँ से संपादित नहीं की जा सकतीं।
        </p>
        <div className="space-y-3">
          {integrations.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 p-3 rounded-lg border border-ink-100"
            >
              <div>
                <div className="text-sm font-semibold text-ink-900">{item.label}</div>
                <div className="text-xs text-ink-500 mt-0.5">{item.description}</div>
              </div>
              {item.configured ? (
                <span className="shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                  सक्रिय
                </span>
              ) : (
                <span className="shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                  सेटअप नहीं — डेवलपर से संपर्क करें
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
