"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserCheck } from "lucide-react";
import { consolidateAdminIdentity } from "@/lib/actions/users";

export function ConsolidateAdminCard() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  function handleClick() {
    if (
      !window.confirm(
        "Rename admin@hindinews.test to \"Ram Gupta\" with full super-administrator access, reassign every article's author/editor to it, and deactivate the other four staff logins (Anita Sharma, Rajesh Verma, Priya Singh, Vikram Nair)? This can be reversed manually, but not with one click."
      )
    ) {
      return;
    }
    setResult(null);
    startTransition(async () => {
      const res = await consolidateAdminIdentity();
      if (res.ok) {
        setResult(`Done — ${res.retiredCount} staff login(s) deactivated and reassigned to Ram Gupta.`);
        router.refresh();
      } else {
        setResult(res.error);
      }
    });
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 space-y-3">
      <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
        <UserCheck className="w-4 h-4" /> One-time cleanup
      </div>
      <p className="text-xs text-amber-800">
        Consolidate every admin account into one &mdash; renames <code>admin@hindinews.test</code> to &quot;Ram Gupta&quot;
        with full super-administrator access, moves every article&apos;s author/editor byline onto it, and deactivates
        the other four demo staff logins. Nothing is deleted.
      </p>
      <button
        disabled={isPending}
        onClick={handleClick}
        className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold disabled:opacity-50"
      >
        {isPending ? "Working..." : "Consolidate to Ram Gupta"}
      </button>
      {result && <p className="text-xs text-amber-900 font-medium">{result}</p>}
    </div>
  );
}
