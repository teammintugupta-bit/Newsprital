import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "Careers" };

export default async function CareersPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  return (
    <DocPage title="Careers" subtitle="Join our team.">
      <p>
        Inglobe News is a growing digital news platform. We don&apos;t have any specific openings
        listed right now, but we&apos;re always keen to connect with talented reporters, editors and
        content creators.
      </p>
      <p>
        If journalism interests you and you&apos;d like to work with us, write to{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a>{" "}
        with a brief introduction and a work sample, if you have one. We&apos;ll reach out when a
        suitable opening comes up.
      </p>
    </DocPage>
  );
}
