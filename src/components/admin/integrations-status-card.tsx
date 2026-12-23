import type { IntegrationStatus } from "@/lib/integrations-status";

export function IntegrationsStatusCard({ integrations }: { integrations: IntegrationStatus[] }) {
  return (
    <div className="bg-white rounded-xl border border-ink-100 p-5">
      <h2 className="font-bold text-ink-900 mb-1">System Integrations</h2>
      <p className="text-xs text-ink-500 mb-4">
        These features depend on server-level credentials and cannot be edited from here.
      </p>
      <div className="space-y-3">
        {integrations.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-lg border border-ink-100">
            <div>
              <div className="text-sm font-semibold text-ink-900">{item.label}</div>
              <div className="text-xs text-ink-500 mt-0.5">{item.description}</div>
            </div>
            {item.configured ? (
              <span className="shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                Active
              </span>
            ) : (
              <span className="shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                Not set up — contact developer
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
