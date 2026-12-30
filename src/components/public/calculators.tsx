"use client";
import { useState } from "react";
import { emi, gratuity, incomeTax, sipValue } from "@/lib/calculators";

const TABS = ["EMI", "SIP", "Income Tax", "Gratuity"] as const;
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const num = (v: string) => Math.max(0, Number(v) || 0);

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm font-semibold text-ink-600 dark:text-ink-200">
      {label}
      <input
        type="number"
        inputMode="decimal"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full h-12 rounded-lg border border-ink-200 dark:border-ink-800 bg-transparent px-3 text-base text-ink-900 dark:text-white"
      />
    </label>
  );
}

function Result({ rows, note }: { rows: [string, string][]; note: string }) {
  return (
    <div className="space-y-3">
      <dl aria-live="polite" className="rounded-xl bg-ink-900 text-white p-5 space-y-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4">
            <dt className="text-sm text-ink-200">{k}</dt>
            <dd className="font-display font-extrabold text-xl">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-ink-400">{note}</p>
    </div>
  );
}

function Emi() {
  const [p, setP] = useState("1000000");
  const [r, setR] = useState("9");
  const [y, setY] = useState("10");
  const months = Math.round(num(y) * 12);
  const monthly = emi(num(p), num(r), months);
  return (
    <>
      <Field label="Loan amount (₹)" value={p} onChange={setP} />
      <Field label="Interest rate (% a year)" value={r} onChange={setR} />
      <Field label="Loan period (years)" value={y} onChange={setY} />
      <Result
        rows={[["Monthly EMI", inr(monthly)], ["Total interest", inr(Math.max(0, monthly * months - num(p)))], ["Total payment", inr(monthly * months)]]}
        note="Assumes a fixed rate and monthly reducing balance. Lender fees are not included."
      />
    </>
  );
}

function Sip() {
  const [p, setP] = useState("5000");
  const [r, setR] = useState("10");
  const [y, setY] = useState("10");
  const months = Math.round(num(y) * 12);
  const value = sipValue(num(p), num(r), months);
  return (
    <>
      <Field label="Monthly investment (₹)" value={p} onChange={setP} />
      <Field label="Assumed return (% a year)" value={r} onChange={setR} />
      <Field label="Period (years)" value={y} onChange={setY} />
      <Result
        rows={[["You invest", inr(num(p) * months)], ["Estimated value", inr(value)]]}
        note="An illustration only. Returns are not guaranteed and investments can lose value. Not investment advice."
      />
    </>
  );
}

function Tax() {
  const [s, setS] = useState("1500000");
  const { taxable, total } = incomeTax(num(s));
  return (
    <>
      <Field label="Yearly salary (₹)" value={s} onChange={setS} />
      <Result
        rows={[["Taxable income", inr(taxable)], ["Tax for the year", inr(total)], ["Average per month", inr(total / 12)]]}
        note="Estimate for a resident salaried person under the new regime, tax year 2026-27, with the ₹75,000 standard deduction and 4% cess. Excludes other income, capital gains and other deductions. Check incometax.gov.in or a tax adviser before filing."
      />
    </>
  );
}

function Gratuity() {
  const [w, setW] = useState("50000");
  const [y, setY] = useState("7");
  const [m, setM] = useState("0");
  const [fixed, setFixed] = useState(false);
  const { eligible, amount } = gratuity(num(w), Math.floor(num(y)), Math.min(11, Math.floor(num(m))), fixed);
  return (
    <>
      <Field label="Last monthly wages for gratuity (₹)" value={w} onChange={setW} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Years of service" value={y} onChange={setY} />
        <Field label="Extra months" value={m} onChange={setM} />
      </div>
      <label className="flex items-center gap-3 min-h-11 text-sm text-ink-600 dark:text-ink-200">
        <input type="checkbox" className="w-5 h-5" checked={fixed} onChange={(e) => setFixed(e.target.checked)} />
        Fixed-term contract
      </label>
      <Result
        rows={[["Estimated gratuity", eligible ? inr(amount) : "Not yet eligible"]]}
        note={`Private-sector estimate: wages × 15 ÷ 26 × service, up to ₹20 lakh. Needs ${fixed ? "1 year" : "5 years"} of service (different rules apply on death or disability). Wages are basic pay plus DA, and can be higher if other allowances exceed half of total pay.`}
      />
    </>
  );
}

export function Calculators() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("EMI");
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`h-11 rounded-full border px-4 text-sm font-semibold ${
              tab === t
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-ink-200 dark:border-ink-800 text-ink-600 dark:text-ink-200"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="space-y-4">
        {tab === "EMI" ? <Emi /> : tab === "SIP" ? <Sip /> : tab === "Income Tax" ? <Tax /> : <Gratuity />}
      </div>
    </div>
  );
}
