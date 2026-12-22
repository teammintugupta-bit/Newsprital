import "server-only";
import nodemailer from "nodemailer";

const hasSmtp = !!process.env.MAIL_USERNAME && !!process.env.MAIL_PASSWORD;

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT ?? 587),
      secure: false,
      auth: { user: process.env.MAIL_USERNAME, pass: process.env.MAIL_PASSWORD },
    })
  : null;

export async function sendMail(opts: { to: string; subject: string; html: string }) {
  if (!transporter) {
    // Dev fallback: no SMTP configured yet — log instead of failing silently.
    console.log("─────────────────────────────────────────────");
    console.log("📧  [DEV MAIL] No SMTP configured — would send:");
    console.log("    To:", opts.to);
    console.log("    Subject:", opts.subject);
    console.log("    Body:", opts.html.replace(/<[^>]+>/g, " ").slice(0, 300));
    console.log("─────────────────────────────────────────────");
    return { dev: true };
  }
  return transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM_ADDRESS}>`,
    ...opts,
  });
}

export function verificationEmailHtml(name: string, link: string) {
  return `<div style="font-family:sans-serif;max-width:480px;margin:auto">
    <h2>Hi ${name},</h2>
    <p>Click the button below to verify your email:</p>
    <a href="${link}" style="background:#B91C1C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block">Verify Email</a>
    <p style="color:#666;font-size:13px;margin-top:20px">If the button doesn't work, open this link: ${link}</p>
  </div>`;
}

export function resetPasswordEmailHtml(name: string, link: string) {
  return `<div style="font-family:sans-serif;max-width:480px;margin:auto">
    <h2>Hi ${name},</h2>
    <p>You requested a password reset. Click the button below (this link expires in 1 hour):</p>
    <a href="${link}" style="background:#B91C1C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block">Reset Password</a>
    <p style="color:#666;font-size:13px;margin-top:20px">If you did not request this, please ignore this email.</p>
  </div>`;
}
