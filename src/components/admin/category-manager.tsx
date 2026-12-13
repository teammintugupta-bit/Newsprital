"use client";
import { useState, useTransition } from "react";
import { upsertCategory, deleteCategory } from "@/lib/actions/categories";
import { Plus, Trash2 } from "lucide-react";

type Category = {
  id: number;
  nameHi: string;
  nameEn: string;
  slug: string;
  type: "category" | "state";
  color: string | null;
  order: number;
};

export function CategoryManager({ initial }: { initial: Category[] }) {
  const [items, setItems] = useState(initial);
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({ nameHi: "", nameEn: "", type: "category" as "category" | "state", color: "#B91C1C" });
  const [error, setError] = useState("");

  function addCategory() {
    if (!form.nameHi || !form.nameEn) return;
    startTransition(async () => {
      const res = await upsertCategory(null, { ...form, order: items.length });
      if (res.ok) {
        setItems((prev) => [...prev, { id: Date.now(), ...form, slug: form.nameEn.toLowerCase(), order: prev.length }]);
        setForm({ nameHi: "", nameEn: "", type: "category", color: "#B91C1C" });
      }
    });
  }

  function remove(id: number) {
    setError("");
    startTransition(async () => {
      const res = await deleteCategory(id);
      if (res.ok) {
        setItems((prev) => prev.filter((c) => c.id !== id));
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-ink-100 p-5">
        <h3 className="font-semibold text-ink-900 text-sm mb-3">Add New Category</h3>
        <div className="flex flex-wrap gap-2">
          <input
            placeholder="Name (Hindi)"
            value={form.nameHi}
            onChange={(e) => setForm((f) => ({ ...f, nameHi: e.target.value }))}
            className="px-3 py-2 rounded-lg border border-ink-200 text-sm w-48"
          />
          <input
            placeholder="Name (English)"
            value={form.nameEn}
            onChange={(e) => setForm((f) => ({ ...f, nameEn: e.target.value }))}
            className="px-3 py-2 rounded-lg border border-ink-200 text-sm w-48"
          />
          <select
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as "category" | "state" }))}
            className="px-3 py-2 rounded-lg border border-ink-200 text-sm"
          >
            <option value="category">Category</option>
            <option value="state">State</option>
          </select>
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
            className="w-10 h-10 rounded-lg border border-ink-200"
          />
          <button
            disabled={isPending}
            onClick={addCategory}
            className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </div>

      {error && (
        <p className="text-sm text-brand-600 bg-brand-50 border border-brand-100 rounded-lg px-3 py-2">{error}</p>
      )}

      <div className="bg-white rounded-xl border border-ink-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-50">
            <tr className="text-left text-ink-500">
              <th className="px-4 py-3 font-medium">Hindi Name</th>
              <th className="px-4 py-3 font-medium">English Name</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id} className="border-t border-ink-50">
                <td className="px-4 py-3 font-medium flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color ?? "#999" }} />
                  {c.nameHi}
                </td>
                <td className="px-4 py-3 text-ink-600">{c.nameEn}</td>
                <td className="px-4 py-3 text-ink-400 font-mono text-xs">{c.slug}</td>
                <td className="px-4 py-3 capitalize text-ink-600">{c.type}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => remove(c.id)} className="text-ink-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
