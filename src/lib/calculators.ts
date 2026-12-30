export function emi(principal: number, annualRate: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 1200;
  if (r === 0) return principal / months;
  const g = Math.pow(1 + r, months);
  return (principal * r * g) / (g - 1);
}

export function sipValue(monthly: number, annualRate: number, months: number) {
  if (monthly <= 0 || months <= 0) return 0;
  const r = annualRate / 1200;
  if (r === 0) return monthly * months;
  return monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
}

// New tax regime, tax year 2026-27. Update after each Budget.
const SLABS: [number, number][] = [
  [400000, 0], [800000, 0.05], [1200000, 0.1], [1600000, 0.15],
  [2000000, 0.2], [2400000, 0.25], [Infinity, 0.3],
];
const SURCHARGE: [number, number][] = [[5000000, 0.1], [10000000, 0.15], [20000000, 0.25]];

function slabTax(taxable: number) {
  let tax = 0;
  let from = 0;
  for (const [to, rate] of SLABS) {
    if (taxable > from) tax += (Math.min(taxable, to) - from) * rate;
    from = to;
  }
  return tax;
}

export function incomeTax(salary: number) {
  const taxable = Math.max(0, salary - 75000);
  // Rebate up to 12 lakh, with marginal relief just above it.
  let tax = taxable <= 1200000 ? 0 : Math.min(slabTax(taxable), taxable - 1200000);
  let previousRate = 0;
  let surcharge = 0;
  for (const [limit, rate] of SURCHARGE) {
    if (taxable > limit) {
      const cap = slabTax(limit) * (1 + previousRate) + (taxable - limit);
      surcharge = Math.min(tax * (1 + rate), cap) - tax;
    }
    previousRate = rate;
  }
  tax += surcharge;
  const cess = tax * 0.04;
  return { taxable, total: Math.round(tax + cess) };
}

export function gratuity(wages: number, years: number, months: number, fixedTerm: boolean) {
  const served = years * 12 + months;
  const eligible = served >= (fixedTerm ? 12 : 60);
  // Fixed-term staff are paid pro rata; others count a part year over six months as a full year.
  const counted = fixedTerm ? served / 12 : years + (months > 6 ? 1 : 0);
  const amount = eligible ? Math.min(2000000, (wages * 15 * counted) / 26) : 0;
  return { eligible, amount };
}
