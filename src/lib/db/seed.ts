/**
 * Database seeder — roles, permissions, admin/staff users, categories,
 * tags, homepage layout, site settings and a realistic set of original
 * Hindi news articles so the CMS and homepage can be reviewed end to end.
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
    .replace(/[^ऀ-ॿa-z0-9\s-]/g, "")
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
  const categoryDefs = [
    { nameHi: "राजनीति", nameEn: "Politics", icon: "landmark", color: "#B91C1C" },
    { nameHi: "व्यापार", nameEn: "Business", icon: "trending-up", color: "#047857" },
    { nameHi: "खेल", nameEn: "Sports", icon: "trophy", color: "#1D4ED8" },
    { nameHi: "मनोरंजन", nameEn: "Entertainment", icon: "clapperboard", color: "#A21CAF" },
    { nameHi: "तकनीक", nameEn: "Technology", icon: "cpu", color: "#0E7490" },
    { nameHi: "शिक्षा", nameEn: "Education", icon: "graduation-cap", color: "#B45309" },
    { nameHi: "स्वास्थ्य", nameEn: "Health", icon: "heart-pulse", color: "#BE123C" },
    { nameHi: "जीवनशैली", nameEn: "Lifestyle", icon: "sparkles", color: "#9333EA" },
    { nameHi: "दुनिया", nameEn: "World", icon: "globe", color: "#1E3A8A" },
    { nameHi: "भारत", nameEn: "National", icon: "flag", color: "#15803D" },
  ];
  for (const c of categoryDefs) {
    await db
      .insert(schema.categories)
      .values({ ...c, slug: slugify(c.nameEn), type: "category" })
      .onDuplicateKeyUpdate({ set: { nameHi: c.nameHi } });
  }

  const stateDefs = [
    "उत्तर प्रदेश", "महाराष्ट्र", "बिहार", "दिल्ली", "राजस्थान", "मध्य प्रदेश",
    "पश्चिम बंगाल", "गुजरात", "तमिलनाडु", "कर्नाटक",
  ];
  for (const nameHi of stateDefs) {
    const nameEn = nameHi; // state names kept bilingual-safe via slug below
    await db
      .insert(schema.categories)
      .values({ nameHi, nameEn, slug: slugify(nameHi) || `state-${Math.random().toString(36).slice(2, 7)}`, type: "state" })
      .onDuplicateKeyUpdate({ set: { nameHi } });
  }

  const allCategories = await db.select().from(schema.categories);
  const catId = (nameEn: string) => allCategories.find((c) => c.nameEn === nameEn)!.id;

  /* ---------------------------------------------------------------- */
  /* Tags                                                               */
  /* ---------------------------------------------------------------- */
  const tagDefs = ["बजट", "चुनाव", "क्रिकेट", "बॉलीवुड", "AI", "मानसून", "शेयर बाज़ार", "स्टार्टअप"];
  for (const name of tagDefs) {
    await db.insert(schema.tags).values({ name, slug: slugify(name) }).onDuplicateKeyUpdate({ set: { name } });
  }
  const allTags = await db.select().from(schema.tags);

  /* ---------------------------------------------------------------- */
  /* Homepage layout                                                    */
  /* ---------------------------------------------------------------- */
  const sections: Array<{ sectionKey: string; title: string; type: (typeof schema.homepageSections.$inferInsert)["type"]; config: object; order: number }> = [
    { sectionKey: "ticker", title: "ब्रेकिंग न्यूज़ टिकर", type: "breaking_ticker", config: {}, order: 1 },
    { sectionKey: "hero", title: "मुख्य समाचार स्लाइडर", type: "hero_slider", config: { limit: 5 }, order: 2 },
    { sectionKey: "latest", title: "ताज़ा खबरें", type: "latest_grid", config: { limit: 8 }, order: 3 },
    { sectionKey: "trending", title: "ट्रेंडिंग", type: "trending_list", config: { limit: 6 }, order: 4 },
    { sectionKey: "ad_top", title: "विज्ञापन", type: "ad_slot", config: { slot: "homepage_top" }, order: 5 },
    { sectionKey: "politics_block", title: "राजनीति", type: "category_block", config: { categorySlug: "politics", limit: 4 }, order: 6 },
    { sectionKey: "business_block", title: "व्यापार", type: "category_block", config: { categorySlug: "business", limit: 4 }, order: 7 },
    { sectionKey: "sports_block", title: "खेल", type: "category_block", config: { categorySlug: "sports", limit: 4 }, order: 8 },
    { sectionKey: "entertainment_block", title: "मनोरंजन", type: "category_block", config: { categorySlug: "entertainment", limit: 4 }, order: 9 },
    { sectionKey: "editorial_block", title: "संपादकीय", type: "editorial_block", config: { limit: 3 }, order: 10 },
    { sectionKey: "newsletter", title: "न्यूज़लेटर", type: "newsletter_cta", config: {}, order: 11 },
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
    { key: "site_name", value: "हिंदी समाचार", type: "string", group: "general" },
    { key: "site_tagline", value: "सच्ची खबर, सही समय पर", type: "string", group: "general" },
    { key: "site_logo", value: "/branding/logo.svg", type: "string", group: "general" },
    { key: "default_og_image", value: "/branding/og-default.jpg", type: "string", group: "seo" },
    { key: "contact_email", value: "contact@hindisamachar.xyz", type: "string", group: "general" },
    { key: "social_facebook", value: "https://www.facebook.com/share/1AP5tZhCt1/", type: "string", group: "social" },
    { key: "social_twitter", value: "https://x.com/Headline24x7", type: "string", group: "social" },
    { key: "social_youtube", value: "https://youtube.com/@headline24x7news?si=gykyMTmkT1xALQdl", type: "string", group: "social" },
    { key: "social_linkedin", value: "https://www.linkedin.com/in/ramkumar-gupta-a779451bb", type: "string", group: "social" },
    { key: "author_name", value: "रामकुमार गुप्ता", type: "string", group: "general" },
    { key: "articles_per_page", value: "12", type: "number", group: "general" },
    { key: "comments_enabled", value: "true", type: "boolean", group: "general" },
    { key: "maintenance_mode", value: "false", type: "boolean", group: "general" },
  ];
  for (const s of settingDefs) {
    await db.insert(schema.settings).values(s).onDuplicateKeyUpdate({ set: { value: s.value } });
  }

  /* ---------------------------------------------------------------- */
  /* Articles — original editorial Hindi content                      */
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
      title: "संसद में नए डिजिटल अर्थव्यवस्था विधेयक पर लंबी बहस, विपक्ष ने जताई आपत्ति",
      excerpt: "सरकार द्वारा पेश किए गए नए डिजिटल अर्थव्यवस्था विधेयक पर आज संसद में घंटों बहस हुई, जिसमें विपक्षी दलों ने डेटा सुरक्षा और छोटे व्यापारियों से जुड़े प्रावधानों पर सवाल उठाए।",
      body: [
        "नई दिल्ली में आज संसद के शीतकालीन सत्र के दौरान सरकार द्वारा प्रस्तुत डिजिटल अर्थव्यवस्था विधेयक पर विस्तृत चर्चा हुई। सत्तापक्ष का कहना है कि यह विधेयक देश में ऑनलाइन कारोबार को सुव्यवस्थित करने और उपभोक्ताओं के हितों की रक्षा करने के लिए लाया गया है।",
        "विपक्षी सदस्यों ने विधेयक के कुछ प्रावधानों पर चिंता जताते हुए कहा कि छोटे और मझोले व्यापारियों पर अनुपालन का अतिरिक्त बोझ पड़ सकता है। उन्होंने डेटा संग्रहण से जुड़े नियमों को और स्पष्ट करने की मांग की।",
        "वित्त मंत्रालय के एक वरिष्ठ अधिकारी ने बताया कि विधेयक पर सभी पक्षों के सुझाव लेने के लिए एक संसदीय समिति बनाई जा सकती है, जो अगले सत्र से पहले अपनी रिपोर्ट सौंपेगी। उद्योग जगत ने भी इस विधेयक के कुछ प्रावधानों पर प्रतिक्रिया दी है।",
        "विश्लेषकों के अनुसार यदि विधेयक पारित होता है, तो इससे ई-कॉमर्स और डिजिटल भुगतान क्षेत्र के नियमन में बड़ा बदलाव आएगा। आने वाले दिनों में इस पर और स्पष्टता मिलने की उम्मीद है।",
      ],
      category: "Politics",
      tags: ["बजट", "चुनाव"],
      author: "reporter1@hindinews.test",
      flags: { isFeatured: true, isBreaking: true },
      hours: 1,
      type: "news",
    },
    {
      title: "शेयर बाज़ार में लगातार तीसरे दिन तेजी, आईटी और बैंकिंग शेयरों में उछाल",
      excerpt: "घरेलू शेयर बाज़ार में आज लगातार तीसरे कारोबारी दिन बढ़त देखने को मिली। आईटी और बैंकिंग क्षेत्र के शेयरों में सबसे ज्यादा खरीदारी हुई।",
      body: [
        "मुंबई शेयर बाज़ार में आज सेंसेक्स और निफ्टी दोनों सूचकांकों में बढ़त दर्ज की गई। कारोबार की शुरुआत से ही खरीदारी का रुझान देखने को मिला, जो दिनभर जारी रहा।",
        "बाज़ार विशेषज्ञों के अनुसार वैश्विक स्तर पर सकारात्मक संकेतों और विदेशी संस्थागत निवेशकों की खरीदारी के चलते बाज़ार में यह तेजी आई है। आईटी कंपनियों के तिमाही नतीजों ने भी निवेशकों का भरोसा बढ़ाया।",
        "बैंकिंग शेयरों में भी अच्छी खरीदारी देखी गई, विशेषकर निजी क्षेत्र के बैंकों के शेयरों में। विश्लेषकों का मानना है कि आने वाली तिमाही में कॉर्पोरेट आय में सुधार जारी रह सकता है।",
        "हालांकि कुछ विश्लेषकों ने निवेशकों को सतर्क रहने की सलाह दी है, क्योंकि वैश्विक कच्चे तेल की कीमतों में उतार-चढ़ाव बाज़ार की चाल को प्रभावित कर सकता है।",
      ],
      category: "Business",
      tags: ["शेयर बाज़ार", "स्टार्टअप"],
      author: "reporter2@hindinews.test",
      flags: { isTrending: true },
      hours: 3,
      type: "news",
    },
    {
      title: "घरेलू क्रिकेट सीज़न में युवा खिलाड़ियों का शानदार प्रदर्शन, चयनकर्ताओं की नजर",
      excerpt: "चल रहे घरेलू क्रिकेट सीज़न में कई युवा खिलाड़ियों ने असाधारण प्रदर्शन करते हुए राष्ट्रीय चयनकर्ताओं का ध्यान अपनी ओर खींचा है।",
      body: [
        "इस सीज़न के घरेलू टूर्नामेंट में कई नई प्रतिभाएं उभरकर सामने आई हैं। खासकर बल्लेबाजी क्रम में युवा खिलाड़ियों ने लगातार बड़ी पारियां खेलकर टीम प्रबंधन को प्रभावित किया है।",
        "एक 22 वर्षीय बल्लेबाज ने इस सीज़न में अब तक तीन शतक जड़े हैं, जिसके बाद चयन समिति ने उन्हें आगामी राष्ट्रीय शिविर के लिए संभावितों की सूची में शामिल करने पर विचार शुरू कर दिया है।",
        "गेंदबाजी विभाग में भी कुछ युवा गेंदबाजों ने तेजी और सटीकता के मेल से बल्लेबाजों को परेशान किया है। कोचिंग स्टाफ का मानना है कि यह प्रतिभा आने वाले वर्षों में राष्ट्रीय टीम के लिए मददगार साबित हो सकती है।",
      ],
      category: "Sports",
      tags: ["क्रिकेट"],
      author: "reporter1@hindinews.test",
      flags: { isTrending: true, isFeatured: true },
      hours: 5,
      type: "news",
    },
    {
      title: "आगामी फिल्म महोत्सव में कई प्रतिष्ठित फिल्मकारों की नई कृतियां होंगी प्रदर्शित",
      excerpt: "इस वर्ष के फिल्म महोत्सव में देश-विदेश के जाने-माने निर्देशकों की नई फिल्मों का प्रीमियर होगा, जिसमें कई उभरते फिल्मकारों की कृतियां भी शामिल हैं।",
      body: [
        "आयोजकों ने बताया कि इस वर्ष महोत्सव में सौ से अधिक फिल्मों का प्रदर्शन किया जाएगा, जिसमें फीचर फिल्मों के साथ-साथ लघु फिल्में और वृत्तचित्र भी शामिल हैं।",
        "उद्घाटन समारोह में एक प्रसिद्ध निर्देशक की नई फिल्म का विश्व प्रीमियर होगा, जिसे लेकर दर्शकों और आलोचकों दोनों में उत्सुकता है। फिल्म की कहानी सामाजिक मुद्दों पर आधारित बताई जा रही है।",
        "महोत्सव के दौरान कई कार्यशालाएं और पैनल चर्चाएं भी आयोजित की जाएंगी, जिसमें नए फिल्मकारों को उद्योग विशेषज्ञों से सीधे संवाद का अवसर मिलेगा।",
      ],
      category: "Entertainment",
      tags: ["बॉलीवुड"],
      author: "reporter2@hindinews.test",
      flags: {},
      hours: 7,
      type: "news",
    },
    {
      title: "कृत्रिम बुद्धिमत्ता आधारित नए उपकरण से छोटे व्यवसायों को मिलेगी मदद",
      excerpt: "एक तकनीकी स्टार्टअप ने ऐसा एआई उपकरण लॉन्च किया है जो छोटे व्यवसायों को उनके रोज़मर्रा के कामकाज को स्वचालित करने में मदद करेगा।",
      body: [
        "स्टार्टअप का दावा है कि यह उपकरण छोटे दुकानदारों और व्यापारियों को बहीखाता प्रबंधन, ग्राहक सेवा और इन्वेंट्री ट्रैकिंग में मदद करेगा, वह भी बिना किसी तकनीकी जानकारी के।",
        "कंपनी के संस्थापक के अनुसार यह उपकरण हिंदी सहित कई भारतीय भाषाओं में उपलब्ध होगा, जिससे छोटे शहरों और कस्बों के व्यापारी भी आसानी से इसका उपयोग कर सकेंगे।",
        "उद्योग विशेषज्ञों का मानना है कि आने वाले वर्षों में एआई आधारित उपकरण भारत के असंगठित क्षेत्र के डिजिटलीकरण में महत्वपूर्ण भूमिका निभा सकते हैं।",
      ],
      category: "Technology",
      tags: ["AI", "स्टार्टअप"],
      author: "reporter1@hindinews.test",
      flags: { isTrending: true },
      hours: 9,
      type: "news",
    },
    {
      title: "स्कूली शिक्षा में नई मूल्यांकन प्रणाली लागू करने की तैयारी, जानिए क्या बदलेगा",
      excerpt: "शिक्षा मंत्रालय नई मूल्यांकन प्रणाली पर काम कर रहा है, जिसमें रटने की बजाय समझ और व्यावहारिक ज्ञान पर अधिक जोर दिया जाएगा।",
      body: [
        "शिक्षा विशेषज्ञों की एक समिति ने स्कूली मूल्यांकन प्रणाली में बदलाव का सुझाव दिया है, जिसके तहत वार्षिक परीक्षाओं के साथ-साथ निरंतर मूल्यांकन को भी महत्व दिया जाएगा।",
        "नई प्रणाली के तहत विद्यार्थियों के व्यावहारिक कौशल, परियोजना कार्य और कक्षा में भागीदारी को भी अंकों में शामिल किया जा सकता है। इससे छात्रों पर परीक्षा का दबाव कम होने की उम्मीद है।",
        "शिक्षकों के प्रशिक्षण के लिए भी विशेष कार्यक्रम तैयार किए जा रहे हैं, ताकि वे नई प्रणाली को प्रभावी ढंग से लागू कर सकें। अभिभावकों के एक वर्ग ने इस बदलाव का स्वागत किया है।",
      ],
      category: "Education",
      tags: [],
      author: "reporter2@hindinews.test",
      flags: {},
      hours: 11,
      type: "news",
    },
    {
      title: "मानसून के बाद बढ़े मौसमी बीमारियों के मामले, डॉक्टरों ने दी सावधानी बरतने की सलाह",
      excerpt: "मानसून के बाद कई शहरों में डेंगू और वायरल बुखार के मामलों में वृद्धि देखी गई है। स्वास्थ्य विभाग ने सावधानी बरतने की अपील की है।",
      body: [
        "स्वास्थ्य विभाग के अनुसार बीते कुछ हफ्तों में अस्पतालों में वायरल बुखार और डेंगू के मरीजों की संख्या में इज़ाफा हुआ है। जलभराव वाले क्षेत्रों में मच्छरजनित बीमारियों का खतरा अधिक बताया जा रहा है।",
        "डॉक्टरों ने सलाह दी है कि बुखार, जोड़ों में दर्द या लगातार थकान महसूस होने पर तुरंत जांच करवाएं और बिना चिकित्सकीय सलाह के दवाइयां न लें।",
        "नगर निगम की टीमें प्रभावित इलाकों में फॉगिंग और सफाई अभियान चला रही हैं। निवासियों से अपील की गई है कि वे घरों के आसपास पानी जमा न होने दें।",
      ],
      category: "Health",
      tags: ["मानसून"],
      author: "reporter1@hindinews.test",
      flags: {},
      hours: 13,
      type: "news",
    },
    {
      title: "सर्दियों में घर पर बनाएं ये पारंपरिक और पौष्टिक व्यंजन, सेहत के लिए हैं फायदेमंद",
      excerpt: "सर्दियों के मौसम में शरीर को गर्म रखने और रोग प्रतिरोधक क्षमता बढ़ाने के लिए पारंपरिक भारतीय व्यंजन एक बेहतरीन विकल्प हैं।",
      body: [
        "सर्दी के मौसम में तिल, गुड़ और मूंगफली से बने व्यंजन शरीर को गर्माहट देने के साथ-साथ ऊर्जा भी प्रदान करते हैं। ये सामग्री आसानी से हर घर में उपलब्ध होती हैं।",
        "पोषण विशेषज्ञों का कहना है कि हरी पत्तेदार सब्जियों और मौसमी फलों को आहार में शामिल करने से सर्दियों में होने वाली सामान्य बीमारियों से बचाव होता है।",
        "हल्दी वाला दूध, अदरक की चाय और देसी घी से बने व्यंजन पीढ़ियों से भारतीय घरों में सर्दियों की पहचान रहे हैं, और आज भी ये उतने ही प्रासंगिक हैं।",
      ],
      category: "Lifestyle",
      tags: [],
      author: "reporter2@hindinews.test",
      flags: {},
      hours: 15,
      type: "news",
    },
    {
      title: "संपादकीय: डिजिटल नियमन और नागरिक स्वतंत्रता के बीच संतुलन जरूरी",
      excerpt: "जैसे-जैसे डिजिटल दुनिया में सरकारी नियमन बढ़ रहा है, यह जरूरी हो गया है कि सुरक्षा और नागरिक स्वतंत्रता के बीच एक संतुलित दृष्टिकोण अपनाया जाए।",
      body: [
        "हाल के वर्षों में डिजिटल क्षेत्र में नियमन को लेकर दुनियाभर की सरकारों ने कई कदम उठाए हैं। भारत भी इस दिशा में नई नीतियां बना रहा है, जो स्वाभाविक और आवश्यक भी है।",
        "लेकिन किसी भी नियमन को लागू करते समय यह ध्यान रखना जरूरी है कि वह नागरिकों की निजता और अभिव्यक्ति की स्वतंत्रता पर अनुचित प्रतिबंध न लगाए। सुरक्षा और स्वतंत्रता के बीच संतुलन बनाना किसी भी लोकतांत्रिक समाज की पहचान होती है।",
        "नीति-निर्माताओं को चाहिए कि वे उद्योग जगत, नागरिक समाज और तकनीकी विशेषज्ञों सहित सभी हितधारकों से व्यापक विचार-विमर्श के बाद ही कोई अंतिम निर्णय लें, ताकि नियम व्यावहारिक और प्रभावी दोनों हों।",
      ],
      category: "National",
      tags: [],
      author: "editor@hindinews.test",
      flags: { isEditorial: true },
      hours: 20,
      type: "editorial",
    },
    {
      title: "अंतरराष्ट्रीय व्यापार सम्मेलन में भारत ने रखा आत्मनिर्भर विनिर्माण का एजेंडा",
      excerpt: "विदेश में आयोजित एक प्रमुख व्यापार सम्मेलन में भारतीय प्रतिनिधिमंडल ने घरेलू विनिर्माण क्षेत्र को बढ़ावा देने और निर्यात बढ़ाने पर जोर दिया।",
      body: [
        "सम्मेलन में भाग ले रहे भारतीय अधिकारियों ने कहा कि देश विनिर्माण क्षेत्र में निवेश आकर्षित करने के लिए कई नई नीतिगत पहल कर रहा है, जिनका लक्ष्य वैश्विक आपूर्ति श्रृंखला में भारत की भूमिका बढ़ाना है।",
        "कई देशों के प्रतिनिधियों ने भारत के साथ द्विपक्षीय व्यापार समझौतों को लेकर भी बातचीत में रुचि दिखाई। विशेषज्ञों के अनुसार आने वाले महीनों में इस दिशा में ठोस प्रगति देखने को मिल सकती है।",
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
      language: "hi",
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
