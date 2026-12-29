import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "Advertise With Us" };

export default async function AdvertisePage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@ingloble.com";

  return (
    <DocPage title="Advertise With Us" subtitle="Grow your reach with our readers.">
      <p>
        Ingloble News offers ad placements on the homepage, category pages and article pages. Our
        readers take an active interest in politics, business, sports, entertainment, technology and
        lifestyle.
      </p>
      <h2>Ad Options</h2>
      <ul>
        <li>Homepage: top banner and sidebar</li>
        <li>Category pages: top banner</li>
        <li>Article pages: two positions below the story</li>
        <li>Sponsored articles, clearly labelled as paid content</li>
      </ul>
      <h2>Get in Touch</h2>
      <p>
        Write to{" "}
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a>{" "}
        for rates and availability.
      </p>
    </DocPage>
  );
}
