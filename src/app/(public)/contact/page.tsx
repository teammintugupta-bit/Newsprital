import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/site";
import { DocPage } from "@/components/public/doc-page";
import { FacebookIcon, TwitterIcon, YoutubeIcon, LinkedinIcon } from "@/components/public/social-icons";

export const metadata: Metadata = { title: "संपर्क करें" };

export default async function ContactPage() {
  const settings = await getSiteSettings().catch(() => ({}) as Record<string, string>);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  const links = [
    { key: "social_facebook", label: "Facebook", Icon: FacebookIcon },
    { key: "social_twitter", label: "X (Twitter)", Icon: TwitterIcon },
    { key: "social_youtube", label: "YouTube", Icon: YoutubeIcon },
    { key: "social_linkedin", label: "LinkedIn", Icon: LinkedinIcon },
  ].filter((l) => settings[l.key]);

  return (
    <DocPage title="संपर्क करें" subtitle="हमें सुनकर खुशी होगी।">
      <p>
        समाचार सुझाव, सुधार अनुरोध, प्रतिक्रिया या किसी भी अन्य जानकारी के लिए आप नीचे दिए गए
        ईमेल पते पर हमसे संपर्क कर सकते हैं:
      </p>
      <p>
        <a href={`mailto:${email}`} className="text-brand-600 font-semibold hover:underline">{email}</a>
      </p>
      {links.length > 0 && (
        <>
          <h2>सोशल मीडिया पर जुड़ें</h2>
          <div className="flex flex-wrap gap-3 not-prose">
            {links.map(({ key, label, Icon }) => (
              <a
                key={key}
                href={settings[key]}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-ink-200 dark:border-ink-700 text-sm font-medium hover:bg-ink-50 dark:hover:bg-ink-800"
              >
                <Icon className="w-4 h-4" /> {label}
              </a>
            ))}
          </div>
        </>
      )}
    </DocPage>
  );
}
