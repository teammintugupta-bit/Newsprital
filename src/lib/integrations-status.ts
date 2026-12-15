import "server-only";

export type IntegrationStatus = {
  key: string;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  configured: boolean;
};

/** Reports which external integrations are actually wired up with real
 * credentials vs. still on placeholder/local defaults — used by the admin
 * settings page so an incomplete integration shows a clear "contact
 * developer" state instead of a control that looks live but silently
 * does nothing. */
export function getIntegrationStatuses(): IntegrationStatus[] {
  const emailConfigured = Boolean(process.env.MAIL_USERNAME && process.env.MAIL_PASSWORD);
  const storageConfigured = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      (process.env.AMPLE_S3_ACCESS_KEY_ID && process.env.AMPLE_S3_SECRET_ACCESS_KEY && process.env.AMPLE_S3_ENDPOINT && process.env.AMPLE_S3_BUCKET)
  );
  const redisUrl = process.env.REDIS_URL ?? "";
  const cacheConfigured = Boolean(redisUrl) && !/127\.0\.0\.1|localhost/.test(redisUrl);
  const aiConfigured = Boolean(process.env.ANTHROPIC_API_KEY);

  return [
    {
      key: "email",
      label: "ईमेल (SMTP)",
      labelEn: "Email (SMTP)",
      description: "खाता सत्यापन, पासवर्ड रीसेट और न्यूज़लेटर ईमेल भेजने के लिए।",
      descriptionEn: "For account verification, password resets and sending newsletter emails.",
      configured: emailConfigured,
    },
    {
      key: "storage",
      label: "फ़ाइल स्टोरेज (Vercel Blob)",
      labelEn: "File storage (Vercel Blob)",
      description: "एडमिन पैनल से अपलोड की गई मीडिया फ़ाइलें स्थायी रूप से सहेजने के लिए।",
      descriptionEn: "To permanently save media files uploaded from the admin panel.",
      configured: storageConfigured,
    },
    {
      key: "cache",
      label: "कैश / Redis",
      labelEn: "Cache / Redis",
      description: "पेज लोड तेज़ करने के लिए सर्वर-साइड कैशिंग।",
      descriptionEn: "Server-side caching to speed up page loads.",
      configured: cacheConfigured,
    },
    {
      key: "ai",
      label: "AI भाषा सहायक (लेख लेखन)",
      labelEn: "AI language assistant (article writing)",
      description: "लेख को शुद्ध हिंदी, हिंग्लिश, सेमी-इंग्लिश या प्रोफेशनल शैली में बदलने के लिए।",
      descriptionEn: "To rewrite article text into pure Hindi, Hinglish, semi-English or a professional style.",
      configured: aiConfigured,
    },
  ];
}
