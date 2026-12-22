"use client";
import { useEffect, useState } from "react";

/** Live total-visitor count, fetched client-side so it's never frozen into
 * a statically-cached page — reads fresh on every mount. */
export function VisitorCount() {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/track/visit")
      .then((res) => res.json())
      .then((data: { ok: boolean; total: number | null }) => {
        if (!cancelled && data.ok && typeof data.total === "number") setTotal(data.total);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (total === null) return null;

  return <span>Total Readers: {total.toLocaleString("en-IN")}</span>;
}
