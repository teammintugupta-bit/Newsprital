import { describe, it, expect } from "vitest";
import { hasAtLeastRole, canAccessAdmin, canSee } from "@/lib/auth/permissions";

describe("hasAtLeastRole", () => {
  it("allows a higher-level role to satisfy a lower requirement", () => {
    expect(hasAtLeastRole("administrator", "editor")).toBe(true);
  });
  it("blocks a lower-level role from a higher requirement", () => {
    expect(hasAtLeastRole("reporter", "editor")).toBe(false);
  });
  it("returns false for an undefined role", () => {
    expect(hasAtLeastRole(undefined, "user")).toBe(false);
  });
});

describe("canAccessAdmin", () => {
  it("denies guests and plain users", () => {
    expect(canAccessAdmin("guest")).toBe(false);
    expect(canAccessAdmin("user")).toBe(false);
    expect(canAccessAdmin("subscriber")).toBe(false);
  });
  it("allows reporter and above", () => {
    expect(canAccessAdmin("reporter")).toBe(true);
    expect(canAccessAdmin("editor")).toBe(true);
    expect(canAccessAdmin("administrator")).toBe(true);
    expect(canAccessAdmin("super-administrator")).toBe(true);
  });
});

describe("canSee", () => {
  it("restricts user management to administrators and above", () => {
    expect(canSee("users", "reporter")).toBe(false);
    expect(canSee("users", "editor")).toBe(false);
    expect(canSee("users", "administrator")).toBe(true);
  });
  it("restricts backups to super-administrator only", () => {
    expect(canSee("backups", "administrator")).toBe(false);
    expect(canSee("backups", "super-administrator")).toBe(true);
  });
  it("allows reporters to see the articles section", () => {
    expect(canSee("articles", "reporter")).toBe(true);
  });
});
