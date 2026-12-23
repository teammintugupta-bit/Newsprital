/**
 * Database seeder — roles, permissions, admin/staff users, categories,
 * tags, homepage layout, site settings and a realistic set of original
 * English news articles so the CMS and homepage can be reviewed end to end.
 *
 * Run with: npm run db:seed
 */
import "dotenv/config";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import bcrypt from "bcryptjs";
import * as schema from "./schema";

const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "hindinews",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "hindi_news",
  ...(process.env.DB_SSL === "true" ? { ssl: { minVersion: "TLSv1.2" as const } } : {}),
});
const db = drizzle(pool, { schema, mode: "default" });

function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function main() {
  console.log("🌱 Seeding database...");

  /* ---------------------------------------------------------------- */
  /* Roles & Permissions                                               */
  /* ---------------------------------------------------------------- */
  const roleDefs = [
    { name: "Guest", slug: "guest", level: 0, description: "Unauthenticated visitor" },
    { name: "User", slug: "user", level: 10, description: "Registered reader" },
    { name: "Subscriber", slug: "subscriber", level: 20, description: "Paying premium reader" },
    { name: "Reporter", slug: "reporter", level: 30, description: "Can draft and submit articles" },
    { name: "Editor", slug: "editor", level: 40, description: "Can review, edit and publish articles" },
    { name: "Administrator", slug: "administrator", level: 50, description: "Manages site operations" },
    { name: "Super Administrator", slug: "super-administrator", level: 100, description: "Full system access" },
  ];
  for (const r of roleDefs) {
    await db.insert(schema.roles).values(r).onDuplicateKeyUpdate({ set: { description: r.description } });
  }
  const allRoles = await db.select().from(schema.roles);
  const roleId = (slug: string) => allRoles.find((r) => r.slug === slug)!.id;

  const permissionGroups: Record<string, string[]> = {
    articles: ["articles.create", "articles.edit", "articles.delete", "articles.publish", "articles.schedule"],
    categories: ["categories.manage"],
    users: ["users.manage", "roles.manage"],
    media: ["media.manage"],
    comments: ["comments.moderate"],
    ads: ["ads.manage"],
    newsletter: ["newsletter.manage"],
    settings: ["settings.manage", "homepage.manage", "seo.manage"],
    system: ["logs.view", "backups.manage"],
  };
  for (const [group, perms] of Object.entries(permissionGroups)) {
    for (const slug of perms) {
      await db
        .insert(schema.permissions)
        .values({ name: slug, slug, group })
        .onDuplicateKeyUpdate({ set: { group } });
    }
  }
  const allPermissions = await db.select().from(schema.permissions);

  const roleGrants: Record<string, string[]> = {
    reporter: ["articles.create", "articles.edit", "media.manage"],
    editor: [
      "articles.create", "articles.edit", "articles.delete", "articles.publish", "articles.schedule",
      "categories.manage", "media.manage", "comments.moderate",
    ],
    administrator: [
      ...Object.values(permissionGroups).flat(),
    ],
    "super-administrator": [...Object.values(permissionGroups).flat()],
  };
  for (const [roleSlug, perms] of Object.entries(roleGrants)) {
    for (const permSlug of perms) {
      const perm = allPermissions.find((p) => p.slug === permSlug);
      if (!perm) continue;
      await db
        .insert(schema.rolePermissions)
        .values({ roleId: roleId(roleSlug), permissionId: perm.id })
        .onDuplicateKeyUpdate({ set: { roleId: roleId(roleSlug) } });
    }
  }

  /* ---------------------------------------------------------------- */
  /* Users                                                              */
  /* ---------------------------------------------------------------- */
  const pass = await bcrypt.hash("Password@123", 10);
  const staff = [
    { name: "Super Admin", email: "superadmin@hindinews.test", roleSlug: "super-administrator" },
    { name: "Anita Sharma", email: "admin@hindinews.test", roleSlug: "administrator" },
    { name: "Rajesh Verma", email: "editor@hindinews.test", roleSlug: "editor" },
    { name: "Priya Singh", email: "reporter1@hindinews.test", roleSlug: "reporter" },
    { name: "Vikram Nair", email: "reporter2@hindinews.test", roleSlug: "reporter" },
    { name: "Demo Reader", email: "reader@hindinews.test", roleSlug: "user" },
  ];
  for (const s of staff) {
    await db
      .insert(schema.users)
      .values({
        name: s.name,
        email: s.email,
        password: pass,
        roleId: roleId(s.roleSlug),
        emailVerifiedAt: new Date(),
        isActive: true,
      })
      .onDuplicateKeyUpdate({ set: { name: s.name } });
  }
  const allUsers = await db.select().from(schema.users);
  const userId = (email: string) => allUsers.find((u) => u.email === email)!.id;

  /* ---------------------------------------------------------------- */
  /* Categories                                                         */
  /* ---------------------------------------------------------------- */
  // The database's name_hi column is still NOT NULL from before the
  // site's English-only rebrand, and nothing reads it anymore — rather
  // than a production migration to drop/relax that column, every seeded
  // category just carries its English name into both columns (same
  // approach used by the admin category-creation action).
  const categoryDefs = [
    { nameEn: "Politics", icon: "landmark", color: "#B91C1C" },
    { nameEn: "Business", icon: "trending-up", color: "#047857" },
    { nameEn: "Sports", icon: "trophy", color: "#1D4ED8" },
    { nameEn: "Entertainment", icon: "clapperboard", color: "#A21CAF" },
    { nameEn: "Technology", icon: "cpu", color: "#0E7490" },
    { nameEn: "Education", icon: "graduation-cap", color: "#B45309" },
    { nameEn: "Health", icon: "heart-pulse", color: "#BE123C" },
    { nameEn: "Lifestyle", icon: "sparkles", color: "#9333EA" },
    { nameEn: "World", icon: "globe", color: "#1E3A8A" },
    { nameEn: "National", icon: "flag", color: "#15803D" },
  ];
  for (const c of categoryDefs) {
    await db
      .insert(schema.categories)
      .values({ nameHi: c.nameEn, nameEn: c.nameEn, icon: c.icon, color: c.color, slug: slugify(c.nameEn), type: "category" })
      .onDuplicateKeyUpdate({ set: { nameHi: c.nameEn } });
  }

  const stateDefs = [
    "Uttar Pradesh", "Maharashtra", "Bihar", "Delhi", "Rajasthan", "Madhya Pradesh",
    "West Bengal", "Gujarat", "Tamil Nadu", "Karnataka",
  ];
  for (const nameEn of stateDefs) {
    await db
      .insert(schema.categories)
      .values({ nameHi: nameEn, nameEn, slug: slugify(nameEn) || `state-${Math.random().toString(36).slice(2, 7)}`, type: "state" })
      .onDuplicateKeyUpdate({ set: { nameHi: nameEn } });
  }

  const allCategories = await db.select().from(schema.categories);
  const catId = (nameEn: string) => allCategories.find((c) => c.nameEn === nameEn)!.id;

  /* ---------------------------------------------------------------- */
  /* Tags                                                               */
  /* ---------------------------------------------------------------- */
  const tagDefs = ["Budget", "Elections", "Cricket", "Bollywood", "AI", "Monsoon", "Stock Market", "Startup"];
  for (const name of tagDefs) {
    await db.insert(schema.tags).values({ name, slug: slugify(name) }).onDuplicateKeyUpdate({ set: { name } });
  }
  const allTags = await db.select().from(schema.tags);

  /* ---------------------------------------------------------------- */
  /* Homepage layout                                                    */
  /* ---------------------------------------------------------------- */
  const sections: Array<{ sectionKey: string; title: string; type: (typeof schema.homepageSections.$inferInsert)["type"]; config: object; order: number }> = [
    { sectionKey: "ticker", title: "Breaking News Ticker", type: "breaking_ticker", config: {}, order: 1 },
    { sectionKey: "hero", title: "Main News Slider", type: "hero_slider", config: { limit: 5 }, order: 2 },
    { sectionKey: "latest", title: "Latest News", type: "latest_grid", config: { limit: 8 }, order: 3 },
    { sectionKey: "trending", title: "Trending", type: "trending_list", config: { limit: 6 }, order: 4 },
    { sectionKey: "ad_top", title: "Advertisement", type: "ad_slot", config: { slot: "homepage_top" }, order: 5 },
    { sectionKey: "politics_block", title: "Politics", type: "category_block", config: { categorySlug: "politics", limit: 4 }, order: 6 },
    { sectionKey: "business_block", title: "Business", type: "category_block", config: { categorySlug: "business", limit: 4 }, order: 7 },
    { sectionKey: "sports_block", title: "Sports", type: "category_block", config: { categorySlug: "sports", limit: 4 }, order: 8 },
    { sectionKey: "entertainment_block", title: "Entertainment", type: "category_block", config: { categorySlug: "entertainment", limit: 4 }, order: 9 },
    { sectionKey: "editorial_block", title: "Editorial", type: "editorial_block", config: { limit: 3 }, order: 10 },
    { sectionKey: "newsletter", title: "Newsletter", type: "newsletter_cta", config: {}, order: 11 },
  ];
  for (const s of sections) {
    await db
      .insert(schema.homepageSections)
      .values(s)
      .onDuplicateKeyUpdate({ set: { title: s.title, order: s.order } });
  }

  /* ---------------------------------------------------------------- */
  /* Settings                                                           */
  /* ---------------------------------------------------------------- */
  const settingDefs: Array<{ key: string; value: string; type: (typeof schema.settings.$inferInsert)["type"]; group: string }> = [
    { key: "site_name", value: "Inglobe News", type: "string", group: "general" },
    { key: "site_tagline", value: "The news that matters, when it matters", type: "string", group: "general" },
    { key: "site_logo", value: "/branding/logo.svg", type: "string", group: "general" },
    { key: "default_og_image", value: "/branding/og-default.jpg", type: "string", group: "seo" },
    { key: "contact_email", value: "contact@hindisamachar.xyz", type: "string", group: "general" },
    { key: "social_facebook", value: "https://www.facebook.com/share/1AP5tZhCt1/", type: "string", group: "social" },
    { key: "social_twitter", value: "https://x.com/Headline24x7", type: "string", group: "social" },
    { key: "social_youtube", value: "https://youtube.com/@headline24x7news?si=gykyMTmkT1xALQdl", type: "string", group: "social" },
    { key: "social_linkedin", value: "https://www.linkedin.com/in/ramkumar-gupta-a779451bb", type: "string", group: "social" },
    { key: "author_name", value: "Ramkumar Gupta", type: "string", group: "general" },
    { key: "articles_per_page", value: "12", type: "number", group: "general" },
    { key: "comments_enabled", value: "true", type: "boolean", group: "general" },
    { key: "maintenance_mode", value: "false", type: "boolean", group: "general" },
  ];
  for (const s of settingDefs) {
    await db.insert(schema.settings).values(s).onDuplicateKeyUpdate({ set: { value: s.value } });
  }

  /* ---------------------------------------------------------------- */
  /* Articles — original editorial English content                    */
  /* ---------------------------------------------------------------- */
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000);

  type Seed = {
    title: string;
    excerpt: string;
    body: string[];
    category: string;
    tags: string[];
    author: string;
    flags: Partial<{ isFeatured: boolean; isBreaking: boolean; isTrending: boolean; isEditorial: boolean }>;
    hours: number;
    type: "news" | "editorial";
  };

  const seeds: Seed[] = [
    {
      title: "Long Debate in Parliament Over New Digital Economy Bill, Opposition Raises Objections",
      excerpt: "The government's newly introduced Digital Economy Bill saw hours of debate in Parliament today, with opposition parties questioning provisions related to data security and small businesses.",
      body: [
        "Parliament's winter session saw extensive discussion today on the Digital Economy Bill introduced by the government. The ruling party says the bill aims to streamline online commerce in the country and protect consumer interests.",
        "Opposition members raised concerns over several provisions, saying small and medium businesses could face an added compliance burden. They demanded greater clarity on the rules governing data collection.",
        "A senior Finance Ministry official said a parliamentary committee may be formed to gather input from all stakeholders, with its report due before the next session. Industry groups have also responded to some of the bill's provisions.",
        "Analysts say that if passed, the bill would bring major changes to how e-commerce and digital payments are regulated. More clarity is expected in the coming days.",
      ],
      category: "Politics",
      tags: ["Budget", "Elections"],
      author: "reporter1@hindinews.test",
      flags: { isFeatured: true, isBreaking: true },
      hours: 1,
      type: "news",
    },
    {
      title: "Stock Market Rallies for Third Straight Day, IT and Banking Shares Surge",
      excerpt: "Domestic stock markets rose for a third consecutive trading session today, with IT and banking sector stocks seeing the heaviest buying.",
      body: [
        "Both the Sensex and the Nifty closed higher today on the Mumbai stock exchanges. Buying momentum was evident from the opening bell and continued through the session.",
        "Market experts attribute the rally to positive global cues and continued buying by foreign institutional investors. Strong quarterly results from IT companies also boosted investor confidence.",
        "Banking stocks also saw strong buying, particularly among private-sector banks. Analysts believe corporate earnings could continue to improve in the coming quarter.",
        "Some analysts, however, have cautioned investors to stay alert, as volatility in global crude oil prices could affect market direction.",
      ],
      category: "Business",
      tags: ["Stock Market", "Startup"],
      author: "reporter2@hindinews.test",
      flags: { isTrending: true },
      hours: 3,
      type: "news",
    },
    {
      title: "Young Players Shine in Domestic Cricket Season, Catch Selectors' Eye",
      excerpt: "Several young players have delivered standout performances in the ongoing domestic cricket season, drawing the attention of national selectors.",
      body: [
        "This season's domestic tournament has produced several new talents. Young batters in particular have impressed team management with a string of big innings.",
        "A 22-year-old batter has scored three centuries so far this season, prompting the selection committee to consider including him on a list of contenders for the upcoming national camp.",
        "Among bowlers too, several young pacers have troubled batters with a mix of speed and accuracy. The coaching staff believes this crop of talent could prove valuable for the national team in the years ahead.",
      ],
      category: "Sports",
      tags: ["Cricket"],
      author: "reporter1@hindinews.test",
      flags: { isTrending: true, isFeatured: true },
      hours: 5,
      type: "news",
    },
    {
      title: "Upcoming Film Festival to Showcase New Works by Renowned Filmmakers",
      excerpt: "This year's film festival will premiere new films from acclaimed directors from India and abroad, alongside works by several emerging filmmakers.",
      body: [
        "Organizers say more than a hundred films will be screened at this year's festival, including feature films as well as short films and documentaries.",
        "A new film by a celebrated director will have its world premiere at the opening ceremony, generating anticipation among both audiences and critics. The film is said to be based on social issues.",
        "Several workshops and panel discussions will also be held during the festival, giving emerging filmmakers a chance to engage directly with industry experts.",
      ],
      category: "Entertainment",
      tags: ["Bollywood"],
      author: "reporter2@hindinews.test",
      flags: {},
      hours: 7,
      type: "news",
    },
    {
      title: "New AI-Powered Tool Launched to Help Small Businesses",
      excerpt: "A tech startup has launched an AI tool designed to help small businesses automate their everyday operations.",
      body: [
        "The startup claims the tool will help small shopkeepers and traders with bookkeeping, customer service and inventory tracking — without requiring any technical expertise.",
        "According to the company's founder, the tool will be available in several Indian languages, making it easier for traders in smaller towns to use.",
        "Industry experts believe AI-based tools could play a significant role in digitizing India's unorganized sector in the coming years.",
      ],
      category: "Technology",
      tags: ["AI", "Startup"],
      author: "reporter1@hindinews.test",
      flags: { isTrending: true },
      hours: 9,
      type: "news",
    },
    {
      title: "New Assessment System Planned for School Education — Here's What Will Change",
      excerpt: "The Ministry of Education is working on a new assessment system that will place greater emphasis on understanding and practical knowledge over rote learning.",
      body: [
        "A committee of education experts has recommended changes to the school assessment system, under which continuous assessment would be given importance alongside annual exams.",
        "Under the new system, students' practical skills, project work and classroom participation could also be factored into their scores, which is expected to reduce exam pressure on students.",
        "Special training programs are also being prepared for teachers so they can implement the new system effectively. A section of parents has welcomed the change.",
      ],
      category: "Education",
      tags: [],
      author: "reporter2@hindinews.test",
      flags: {},
      hours: 11,
      type: "news",
    },
    {
      title: "Seasonal Illnesses Rise After Monsoon, Doctors Urge Caution",
      excerpt: "Cases of dengue and viral fever have risen in several cities after the monsoon. The health department has urged people to take precautions.",
      body: [
        "According to the health department, hospitals have seen a rise in viral fever and dengue cases over the past few weeks. Areas with waterlogging are said to carry a higher risk of mosquito-borne illnesses.",
        "Doctors advise anyone experiencing fever, joint pain or persistent fatigue to get tested immediately and avoid taking medication without medical advice.",
        "Municipal teams are carrying out fogging and cleaning drives in affected areas. Residents have been urged not to let water collect around their homes.",
      ],
      category: "Health",
      tags: ["Monsoon"],
      author: "reporter1@hindinews.test",
      flags: {},
      hours: 13,
      type: "news",
    },
    {
      title: "Traditional, Nutritious Dishes to Make at Home This Winter",
      excerpt: "Traditional Indian dishes are an excellent choice for keeping the body warm and boosting immunity during the winter months.",
      body: [
        "Dishes made with sesame, jaggery and peanuts provide warmth as well as energy during the winter — ingredients that are easily available in every home.",
        "Nutrition experts say including leafy greens and seasonal fruits in the diet helps protect against common winter illnesses.",
        "Turmeric milk, ginger tea and dishes made with desi ghee have been a winter staple in Indian homes for generations — and remain just as relevant today.",
      ],
      category: "Lifestyle",
      tags: [],
      author: "reporter2@hindinews.test",
      flags: {},
      hours: 15,
      type: "news",
    },
    {
      title: "Editorial: The Need for a Balance Between Digital Regulation and Civil Liberties",
      excerpt: "As government regulation of the digital world increases, it has become necessary to adopt a balanced approach between security and civil liberties.",
      body: [
        "In recent years, governments around the world have taken several steps to regulate the digital space. India, too, is formulating new policies in this direction — a natural and necessary move.",
        "But in implementing any such regulation, it is important to ensure that it does not place undue restrictions on citizens' privacy and freedom of expression. Striking a balance between security and liberty is the hallmark of any democratic society.",
        "Policymakers should reach any final decision only after broad consultation with all stakeholders, including industry, civil society and technical experts, so that the resulting rules are both practical and effective.",
      ],
      category: "National",
      tags: [],
      author: "editor@hindinews.test",
      flags: { isEditorial: true },
      hours: 20,
      type: "editorial",
    },
    {
      title: "India Pushes Self-Reliant Manufacturing Agenda at International Trade Conference",
      excerpt: "At a major trade conference held abroad, the Indian delegation emphasized boosting domestic manufacturing and increasing exports.",
      body: [
        "Indian officials attending the conference said the country is launching several new policy initiatives to attract investment in manufacturing, aimed at expanding India's role in the global supply chain.",
        "Representatives from several countries also expressed interest in discussing bilateral trade agreements with India. Experts say concrete progress in this direction could be seen in the coming months.",
      ],
      category: "World",
      tags: [],
      author: "reporter2@hindinews.test",
      flags: {},
      hours: 23,
      type: "news",
    },
  ];

  for (const s of seeds) {
    const slug = slugify(s.title) + "-" + Math.random().toString(36).slice(2, 7);
    const contentHtml = s.body.map((p) => `<p>${p}</p>`).join("\n");
    const contentJson = JSON.stringify({
      type: "doc",
      content: s.body.map((p) => ({ type: "paragraph", content: [{ type: "text", text: p }] })),
    });
    const wordCount = s.body.join(" ").split(/\s+/).length;

    const [result] = await db.insert(schema.articles).values({
      title: s.title,
      slug,
      excerpt: s.excerpt,
      content: contentJson,
      contentHtml,
      authorId: userId(s.author),
      editorId: userId("editor@hindinews.test"),
      categoryId: catId(s.category),
      status: "published",
      isFeatured: !!s.flags.isFeatured,
      isBreaking: !!s.flags.isBreaking,
      isTrending: !!s.flags.isTrending,
      isEditorial: s.type === "editorial",
      articleType: s.type === "editorial" ? "editorial" : "news",
      readingTimeMinutes: Math.max(1, Math.round(wordCount / 200)),
      viewsCount: Math.floor(Math.random() * 5000) + 100,
      publishedAt: hoursAgo(s.hours),
      seoTitle: s.title,
      seoDescription: s.excerpt,
      language: "en",
    });

    const articleId = (result as unknown as { insertId: number }).insertId;
    for (const tagName of s.tags) {
      const tag = allTags.find((t) => t.name === tagName);
      if (tag) {
        await db.insert(schema.articleTags).values({ articleId, tagId: tag.id }).onDuplicateKeyUpdate({ set: { tagId: tag.id } });
      }
    }
  }

  console.log("✅ Seed complete.");
  console.log("\nLogin credentials (password for all: Password@123):");
  for (const s of staff) console.log(`  ${s.roleSlug.padEnd(20)} ${s.email}`);

  await pool.end();
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
