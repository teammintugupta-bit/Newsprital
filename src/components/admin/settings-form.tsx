"use client";
import { useState, useTransition } from "react";
import { updateSetting } from "@/lib/actions/moderation";
import { Save } from "lucide-react";

export function SettingsForm({
  fields,
  initial,
}: {
  fields: { key: string; label: string; type?: "text" | "textarea" | "checkbox" }[];
  initial: Record<string, string>;
}) {
  const [values, setValues] = useState(initial);
  const [isPending, startTransition] = useTransition();
  const [savedAt, setSavedAt] = useState<number | null>(null);

  function save() {
    startTransition(async () => {
      await Promise.all(Object.entries(values).map(([k, v]) => updateSetting(k, v)));
      setSavedAt(Date.now());
    });
  }

  return (
    <div className="bg-white rounded-xl border border-ink-100 p-5 space-y-4">
      {fields.map((f) => (
        <div key={f.key}>
          <label className="text-sm font-medium text-ink-700">{f.label}</label>
          {f.type === "textarea" ? (
            <textarea
              value={values[f.key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              rows={3}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-ink-200 text-sm"
            />
          ) : f.type === "checkbox" ? (
            <div className="mt-1">
              <input
                type="checkbox"
                checked={values[f.key] === "true"}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: String(e.target.checked) }))}
                className="accent-brand-600 w-4 h-4"
              />
            </div>
          ) : (
            <input
              value={values[f.key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-ink-200 text-sm"
            />
          )}
        </div>
      ))}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={save}
          disabled={isPending}
          className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {isPending ? "Saving..." : "Save Settings"}
        </button>
        {savedAt && <span className="text-xs text-emerald-600">Saved!</span>}
      </div>
    </div>
  );
}
