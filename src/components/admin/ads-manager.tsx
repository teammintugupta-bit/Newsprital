"use client";
import { useState, useTransition } from "react";
import { createAd, toggleAd } from "@/lib/actions/moderation";
import { Plus } from "lucide-react";

type Ad = { id: number; name: string; placementSlot: string; isActive: boolean; impressions: number; clicks: number };

const SLOTS = ["homepage_top", "homepage_sidebar", "article_inline", "article_sidebar", "category_top", "footer"];

export function AdsManager({ initial }: { initial: Ad[] }) {
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState({ name: "", placementSlot: SLOTS[0], imageUrl: "", linkUrl: "" });
  const [, startTransition] = useTransition();

  function add() {
    if (!form.name) return;
    startTransition(async () => {
      const res = await createAd(form);
      if (res.ok) {
        setItems((prev) => [...prev, { id: Date.now(), name: form.name, placementSlot: form.placementSlot, isActive: true, impressions: 0, clicks: 0 }]);
        setForm({ name: "", placementSlot: SLOTS[0], imageUrl: "", linkUrl: "" });
      }
    });
  }

  function toggle(id: number, isActive: boolean) {
    setItems((prev) => prev.map((a) => (a.id === id ? { ...a, isActive } : a)));
    startTransition(() => { void toggleAd(id, isActive); });
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-ink-100 p-5 flex flex-wrap gap-2">
        <input placeholder="Ad name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="px-3 py-2 rounded-lg border border-ink-200 text-sm w-48" />
        <select value={form.placementSlot} onChange={(e) => setForm((f) => ({ ...f, placementSlot: e.target.value }))} className="px-3 py-2 rounded-lg border border-ink-200 text-sm">
          {SLOTS.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <input placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} className="px-3 py-2 rounded-lg border border-ink-200 text-sm w-48" />
        <input placeholder="Link URL" value={form.linkUrl} onChange={(e) => setForm((f) => ({ ...f, linkUrl: e.target.value }))} className="px-3 py-2 rounded-lg border border-ink-200 text-sm w-48" />
        <button onClick={add} className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Add Ad
        </button>
      </div>
      <div className="bg-white rounded-xl border border-ink-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-50"><tr className="text-left text-ink-500">
            <th className="px-4 py-3 font-medium">Name</th><th className="px-4 py-3 font-medium">Slot</th>
            <th className="px-4 py-3 font-medium">Impressions</th><th className="px-4 py-3 font-medium">Clicks</th>
            <th className="px-4 py-3 font-medium">Active</th>
          </tr></thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id} className="border-t border-ink-50">
                <td className="px-4 py-3 font-medium">{a.name}</td>
                <td className="px-4 py-3 text-ink-600 capitalize">{a.placementSlot.replace("_", " ")}</td>
                <td className="px-4 py-3 text-ink-500">{a.impressions}</td>
                <td className="px-4 py-3 text-ink-500">{a.clicks}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle(a.id, !a.isActive)} className={`px-2 py-0.5 rounded-full text-xs font-medium ${a.isActive ? "bg-emerald-100 text-emerald-700" : "bg-ink-200 text-ink-500"}`}>
                    {a.isActive ? "Active" : "Paused"}
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5} className="text-center py-10 text-ink-400">No advertisements yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
