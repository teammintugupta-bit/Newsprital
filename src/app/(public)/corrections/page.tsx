import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "Corrections Policy" };

export default async function CorrectionsPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  return (
    <DocPage title="Corrections Policy" subtitle="Accuracy is our highest priority.">
      <p>
        We make every effort to publish correct and accurate news. Even so, if a factual error is
        found in any of our published articles, we are committed to correcting it as quickly as
        possible.
      </p>
      <h2>How to Report an Error</h2>
      <p>
        If you spot a mistake in an article, please write to us at{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a>{" "}
        with the article&apos;s link and details of the error.
      </p>
      <h2>Correction Process</h2>
      <p>
        Once confirmed, we will update the article and, where appropriate, add a clear correction
        note at the end of the article explaining what changed.
      </p>
      <h2>Syndicated / External News</h2>
      <p>
        For errors in news items sourced from external publishers, we also recommend contacting the
        original publisher directly, since that content belongs to them.
      </p>
    </DocPage>
  );
}
