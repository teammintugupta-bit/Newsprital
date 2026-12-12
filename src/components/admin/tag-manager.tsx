"use client";
import { useState, useTransition } from "react";
import { createTag, deleteTag } from "@/lib/actions/categories";
import { Plus, Trash2, Tag as TagIcon } from "lucide-react";

export function TagManager({ initial }: { initial: { id: number; name: string; slug: string }[] }) {
  const [items, setItems] = useState(initial);
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();

  function add() {
    if (!name.trim()) return;
    startTransition(async () => {
      const res = await createTag(name.trim());
      if (res.ok) {
        setItems((prev) => [...prev, { id: Date.now(), name, slug: name.toLowerCase() }]);
        setName("");
      }
    });
  }

  function remove(id: number) {
    startTransition(async () => {
      await deleteTag(id);
      setItems((prev) => prev.filter((t) => t.id !== id));
    });
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-ink-100 p-5 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New tag name..."
          className="flex-1 px-3 py-2 rounded-lg border border-ink-200 text-sm"
        />
        <button
          disabled={isPending}
          onClick={add}
          className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Add Tag
        </button>
      </div>
      <div className="bg-white rounded-xl border border-ink-100 p-5 flex flex-wrap gap-2">
        {items.map((t) => (
          <span key={t.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink-100 text-sm">
            <TagIcon className="w-3 h-3 text-ink-400" /> {t.name}
            <button onClick={() => remove(t.id)} className="text-ink-400 hover:text-red-600 ml-1">
              <Trash2 className="w-3 h-3" />
            </button>
          </span>
        ))}
        {items.length === 0 && <p className="text-ink-400 text-sm">No tags yet.</p>}
      </div>
    </div>
  );
}
