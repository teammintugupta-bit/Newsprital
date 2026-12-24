import { getSiteSettings } from "@/lib/data/site";
import { SettingsForm } from "@/components/admin/settings-form";
import { getIntegrationStatuses } from "@/lib/integrations-status";
import { IntegrationsStatusCard } from "@/components/admin/integrations-status-card";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  const integrations = getIntegrationStatuses();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Site Settings</h1>
        <p className="text-sm text-ink-500">General configuration for Ingloble News</p>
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

      <IntegrationsStatusCard integrations={integrations} />
    </div>
  );
}
