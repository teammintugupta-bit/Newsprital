import { describe, it, expect } from "vitest";
import { decodeSlug } from "@/lib/utils/slug";

describe("decodeSlug", () => {
  it("decodes a single-encoded Hindi slug", () => {
    const encoded = encodeURIComponent("राजनीति-802pk");
    expect(decodeSlug(encoded)).toBe("राजनीति-802pk");
  });

  it("decodes a double-encoded slug (seen from some router runtimes)", () => {
    const once = encodeURIComponent("बजट-ab12c");
    const twice = encodeURIComponent(once);
    expect(decodeSlug(twice)).toBe("बजट-ab12c");
  });

  it("is a safe no-op for already-decoded plain ASCII slugs", () => {
    expect(decodeSlug("business-article-123")).toBe("business-article-123");
  });

  it("does not throw on malformed percent sequences", () => {
    expect(() => decodeSlug("50%-off-sale")).not.toThrow();
  });
});
