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
      label: "Email (SMTP)",
      description: "For account verification, password resets and sending newsletter emails.",
      configured: emailConfigured,
    },
    {
      key: "storage",
      label: "File storage (Vercel Blob)",
      description: "To permanently save media files uploaded from the admin panel.",
      configured: storageConfigured,
    },
    {
      key: "cache",
      label: "Cache / Redis",
      description: "Server-side caching to speed up page loads.",
      configured: cacheConfigured,
    },
    {
      key: "ai",
      label: "AI style assistant (article writing)",
      description: "To rewrite article text as formal, conversational, concise or simple English.",
      configured: aiConfigured,
    },
  ];
}
