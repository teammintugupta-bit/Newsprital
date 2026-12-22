import { describe, it, expect } from "vitest";
import { formatViews, readingTimeLabel, formatRelativeHindi } from "@/lib/utils/format";

describe("formatViews", () => {
  it("formats small counts as plain digits", () => {
    expect(formatViews(42)).toBe("42");
  });
  it("formats thousands with a K suffix", () => {
    expect(formatViews(2500)).toBe("2.5K");
  });
  it("formats millions with an M suffix", () => {
    expect(formatViews(1500000)).toBe("1.5M");
  });
});

describe("readingTimeLabel", () => {
  it("renders a minute-read label", () => {
    expect(readingTimeLabel(5)).toBe("5 min read");
  });
});

describe("formatRelativeHindi", () => {
  it("returns 'Just now' for very recent timestamps", () => {
    expect(formatRelativeHindi(new Date())).toBe("Just now");
  });
  it("returns minutes-ago label", () => {
    const d = new Date(Date.now() - 5 * 60 * 1000);
    expect(formatRelativeHindi(d)).toBe("5 mins ago");
  });
  it("returns hours-ago label", () => {
    const d = new Date(Date.now() - 3 * 3600 * 1000);
    expect(formatRelativeHindi(d)).toBe("3 hours ago");
  });
  it("returns empty string for null", () => {
    expect(formatRelativeHindi(null)).toBe("");
  });
});
