import { describe, it, expect } from "vitest";
import { toHindiDigits, formatViews, readingTimeLabel, formatRelativeHindi } from "@/lib/utils/format";

describe("toHindiDigits", () => {
  it("converts Arabic numerals to Devanagari digits", () => {
    expect(toHindiDigits(123)).toBe("१२३");
    expect(toHindiDigits("0")).toBe("०");
    expect(toHindiDigits("4.5")).toBe("४.५");
  });
});

describe("formatViews", () => {
  it("formats small counts as plain Hindi digits", () => {
    expect(formatViews(42)).toBe("४२");
  });
  it("formats thousands as हज़ार", () => {
    expect(formatViews(2500)).toBe("२.५ हज़ार");
  });
  it("formats lakhs as लाख", () => {
    expect(formatViews(150000)).toBe("१.५ लाख");
  });
});

describe("readingTimeLabel", () => {
  it("renders minutes in Hindi digits", () => {
    expect(readingTimeLabel(5)).toBe("५ मिनट पढ़ें");
  });
});

describe("formatRelativeHindi", () => {
  it("returns अभी for very recent timestamps", () => {
    expect(formatRelativeHindi(new Date())).toBe("अभी");
  });
  it("returns minutes-ago label", () => {
    const d = new Date(Date.now() - 5 * 60 * 1000);
    expect(formatRelativeHindi(d)).toBe("५ मिनट पहले");
  });
  it("returns hours-ago label", () => {
    const d = new Date(Date.now() - 3 * 3600 * 1000);
    expect(formatRelativeHindi(d)).toBe("३ घंटे पहले");
  });
  it("returns empty string for null", () => {
    expect(formatRelativeHindi(null)).toBe("");
  });
});
