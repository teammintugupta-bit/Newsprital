import "server-only";
import { db } from "@/lib/db";
import { categories, tags, articles, articleTags, users, roles } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";

export async function getAllCategoriesForAdmin() {
  return db.select().from(categories).orderBy(asc(categories.type), asc(categories.order));
}

export async function getAllTagsForAdmin() {
  return db.select().from(tags).orderBy(asc(tags.name));
}

export async function getArticleForEdit(id: number) {
  const [article] = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
  if (!article) return null;
  const tagRows = await db
    .select({ tagId: articleTags.tagId })
    .from(articleTags)
    .where(eq(articleTags.articleId, id));
  return { article, tagIds: tagRows.map((t) => t.tagId) };
}

export async function getAllUsersForAdmin() {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      isActive: users.isActive,
      createdAt: users.createdAt,
      lastLoginAt: users.lastLoginAt,
      roleName: roles.name,
      roleSlug: roles.slug,
      roleId: users.roleId,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .orderBy(asc(users.name));
}

export async function getAllRoles() {
  return db.select().from(roles).orderBy(asc(roles.level));
}
