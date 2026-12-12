/**
 * Role & permission helpers. Roles form a strict hierarchy by `level`
 * (see seed.ts): Guest(0) < User(10) < Subscriber(20) < Reporter(30)
 * < Editor(40) < Administrator(50) < Super Administrator(100).
 */

export type RoleSlug =
  | "guest"
  | "user"
  | "subscriber"
  | "reporter"
  | "editor"
  | "administrator"
  | "super-administrator";

export const ROLE_LEVELS: Record<RoleSlug, number> = {
  guest: 0,
  user: 10,
  subscriber: 20,
  reporter: 30,
  editor: 40,
  administrator: 50,
  "super-administrator": 100,
};

/** Minimum role required to access /admin at all. */
export const ADMIN_MIN_LEVEL = ROLE_LEVELS.reporter;

export function hasAtLeastRole(userRole: RoleSlug | undefined, required: RoleSlug): boolean {
  if (!userRole) return false;
  return ROLE_LEVELS[userRole] >= ROLE_LEVELS[required];
}

export function canAccessAdmin(userRole: RoleSlug | undefined): boolean {
  if (!userRole) return false;
  return ROLE_LEVELS[userRole] >= ADMIN_MIN_LEVEL;
}

export const ADMIN_NAV_PERMISSIONS = {
  dashboard: ["reporter", "editor", "administrator", "super-administrator"],
  articles: ["reporter", "editor", "administrator", "super-administrator"],
  categories: ["editor", "administrator", "super-administrator"],
  tags: ["editor", "administrator", "super-administrator"],
  authors: ["editor", "administrator", "super-administrator"],
  users: ["administrator", "super-administrator"],
  roles: ["super-administrator"],
  media: ["reporter", "editor", "administrator", "super-administrator"],
  ads: ["administrator", "super-administrator"],
  newsletter: ["administrator", "super-administrator"],
  comments: ["editor", "administrator", "super-administrator"],
  homepage: ["administrator", "super-administrator"],
  seo: ["administrator", "super-administrator"],
  settings: ["administrator", "super-administrator"],
  logs: ["administrator", "super-administrator"],
  backups: ["super-administrator"],
} as const satisfies Record<string, RoleSlug[]>;

export function canSee(section: keyof typeof ADMIN_NAV_PERMISSIONS, role: RoleSlug | undefined) {
  if (!role) return false;
  return (ADMIN_NAV_PERMISSIONS[section] as readonly string[]).includes(role);
}
