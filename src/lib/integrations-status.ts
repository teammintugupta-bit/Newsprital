import "server-only";

export type IntegrationStatus = {
  key: string;
  label: string;
  description: string;
  configured: boolean;
};

/** Reports which external integrations are actually wired up with real
 * credentials vs. still on placeholder/local defaults — used by the admin
 * settings page so an incomplete integration shows a clear "contact
 * developer" state instead of a control that looks live but silently
 * does nothing. */
export function getIntegrationStatuses(): IntegrationStatus[] {
  const emailConfigured = Boolean(process.env.MAIL_USERNAME && process.env.MAIL_PASSWORD);
  const storageConfigured = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const redisUrl = process.env.REDIS_URL ?? "";
  const cacheConfigured = Boolean(redisUrl) && !/127\.0\.0\.1|localhost/.test(redisUrl);

  return [
    {
      key: "email",
      label: "ईमेल (SMTP)",
      description: "खाता सत्यापन, पासवर्ड रीसेट और न्यूज़लेटर ईमेल भेजने के लिए।",
      configured: emailConfigured,
    },
    {
      key: "storage",
      label: "फ़ाइल स्टोरेज (Vercel Blob)",
      description: "एडमिन पैनल से अपलोड की गई मीडिया फ़ाइलें स्थायी रूप से सहेजने के लिए।",
      configured: storageConfigured,
    },
    {
      key: "cache",
      label: "कैश / Redis",
      description: "पेज लोड तेज़ करने के लिए सर्वर-साइड कैशिंग।",
      configured: cacheConfigured,
    },
  ];
}
