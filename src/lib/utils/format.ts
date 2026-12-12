/** Hindi-locale relative time, date and number formatting helpers. */

const hindiNumerals: Record<string, string> = {
  "0": "०", "1": "१", "2": "२", "3": "३", "4": "४",
  "5": "५", "6": "६", "7": "७", "8": "८", "9": "९",
};

export function toHindiDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => hindiNumerals[d] ?? d);
}

export function formatHindiDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("hi-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatRelativeHindi(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  const diffMs = Date.now() - d.getTime();
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "अभी";
  if (minutes < 60) return `${toHindiDigits(minutes)} मिनट पहले`;
  if (hours < 24) return `${toHindiDigits(hours)} घंटे पहले`;
  if (days < 7) return `${toHindiDigits(days)} दिन पहले`;
  return formatHindiDate(d);
}

export function formatViews(count: number): string {
  if (count >= 100000) return `${toHindiDigits((count / 100000).toFixed(1))} लाख`;
  if (count >= 1000) return `${toHindiDigits((count / 1000).toFixed(1))} हज़ार`;
  return toHindiDigits(count);
}

export function readingTimeLabel(minutes: number): string {
  return `${toHindiDigits(minutes)} मिनट पढ़ें`;
}
