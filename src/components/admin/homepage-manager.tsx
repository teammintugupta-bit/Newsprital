"use client";
import { useState, useTransition } from "react";
import { toggleHomepageSection } from "@/lib/actions/moderation";
import { GripVertical } from "lucide-react";

type Section = { id: number; sectionKey: string; title: string; type: string; order: number; isActive: boolean };

export function HomepageManager({ initial }: { initial: Section[] }) {
  const [items, setItems] = useState(initial);
  const [, startTransition] = useTransition();

  function toggle(id: number, isActive: boolean) {
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, isActive } : s)));
    startTransition(() => { void toggleHomepageSection(id, isActive); });
  }

  return (
    <div className="bg-white rounded-xl border border-ink-100 divide-y divide-ink-50">
      {items
        .sort((a, b) => a.order - b.order)
        .map((s) => (
          <div key={s.id} className="p-4 flex items-center gap-3">
            <GripVertical className="w-4 h-4 text-ink-300" />
            <div className="flex-1">
              <p className="font-medium text-ink-800 text-sm">{s.title}</p>
              <p className="text-xs text-ink-400 capitalize">{s.type.replace("_", " ")} · order {s.order}</p>
            </div>
            <button
              onClick={() => toggle(s.id, !s.isActive)}
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                s.isActive ? "bg-emerald-100 text-emerald-700" : "bg-ink-200 text-ink-500"
              }`}
            >
              {s.isActive ? "Visible" : "Hidden"}
            </button>
          </div>
        ))}
    </div>
  );
}
