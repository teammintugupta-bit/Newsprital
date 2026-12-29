import { containsDevanagari } from "@/lib/translate";
import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";
import { ShieldCheck, BadgeCheck, FileCheck2, UserCheck } from "lucide-react";

export const metadata: Metadata = { title: "Trust & Standards" };

export default async function TrustPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@ingloble.com";
  // English-only site: ignore a saved name that is still in Hindi.
  const authorName =
    settings.author_name && !containsDevanagari(settings.author_name) ? settings.author_name : "Ram Kumar Gupta";

  const badges = [
    {
      icon: ShieldCheck,
      title: "Secured with HTTPS",
      desc: "This entire site runs on an encrypted connection (HTTPS) — look for the lock icon in your browser's address bar.",
    },
    {
      icon: UserCheck,
      title: "Public Ownership",
      desc: "This site's owner/founder name and social profiles are publicly shown, not anonymous.",
      href: "/about",
      linkLabel: "View author/owner profile →",
    },
    {
      icon: FileCheck2,
      title: "Corrections Policy",
      desc: "There is a clear, public process for correcting and disclosing any factual error that comes to light.",
      href: "/corrections",
      linkLabel: "Read the corrections policy →",
    },
    {
      icon: BadgeCheck,
      title: "Source Attribution",
      desc: "Syndicated/external news items clearly display the name of their original source (such as BBC News or NDTV).",
    },
  ];

  return (
    <DocPage
      title="Trust & Standards"
      subtitle="Stating clearly what we do — rather than making a vague claim."
    >
      <p>
        Many sites on the internet display badges or certification marks to build trust that
        aren&apos;t actually verified. We think it&apos;s better to simply state what actually exists
        on this site — so you can check for yourself.
      </p>

      <div className="grid sm:grid-cols-2 gap-4 not-prose my-6">
        {badges.map((b) => (
          <div key={b.title} className="rounded-xl border border-ink-100 p-4 flex gap-3">
            <b.icon className="w-6 h-6 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-ink-900 text-sm">{b.title}</div>
              <p className="text-xs text-ink-500 mt-1">{b.desc}</p>
              {b.href && (
                <Link href={b.href} className="text-xs font-semibold text-brand-600 hover:underline mt-1.5 inline-block">
                  {b.linkLabel}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      <h2>Editorial Independence</h2>
      <p>
        Our editorial team selects and publishes news independent of advertising or any outside
        influence. Articles clearly display the name &ldquo;{authorName}&rdquo; or the relevant
        author&apos;s name.
      </p>

      <h2>What We Don&apos;t Claim, Right Now</h2>
      <p>
        We do not claim to hold any formal registration or accreditation (such as &ldquo;government
        certified&rdquo; or an official badge from any specific body) from a government body, press
        council, or third-party agency, unless it has actually been completed. As soon as any such
        genuine registration is completed, we will clearly update this page.
      </p>

      <h2>Questions or Complaints?</h2>
      <p>
        For any question about an article, policy, or this page, write to us at{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a>.
      </p>
    </DocPage>
  );
}
