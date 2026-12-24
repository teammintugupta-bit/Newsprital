import type { Metadata } from "next";
import { DocPage } from "@/components/public/doc-page";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <DocPage title="Terms & Conditions">
      <p>By using Ingloble News, you agree to the following terms.</p>
      <h2>Use of Content</h2>
      <p>
        Original articles published on this website are for personal, non-commercial use only. Do
        not republish or commercially use any content without written permission.
      </p>
      <h2>Content from External Sources</h2>
      <p>
        News shown in some sections is syndicated from other news organisations via public RSS
        feeds and is always shown with the name and link of the original source. Copyright in this
        news remains with the respective original publisher.
      </p>
      <h2>Account Responsibility</h2>
      <p>If you create an account on this site, it is your responsibility to keep your login details secure.</p>
      <h2>Limitation of Liability</h2>
      <p>
        We strive to provide accurate information, but we are not liable for any errors, omissions,
        or information obtained from third-party sources.
      </p>
      <h2>Changes</h2>
      <p>We may update these terms from time to time. The updated version will be available on this same page.</p>
    </DocPage>
  );
}
