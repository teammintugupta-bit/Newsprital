import { WhatsappIcon } from "./social-icons";

// A direct, always-visible WhatsApp share link — rather than relying only on
// the native share sheet (which many desktop browsers don't expose at all),
// since WhatsApp forwarding is the single biggest distribution channel for
// Hindi news readers in India.
export function WhatsappShareButton({ title, url }: { title: string; url: string }) {
  const text = `${title} - ${url}`;
  const href = `https://wa.me/?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-1 text-[#25D366] hover:underline"
    >
      <WhatsappIcon className="w-4 h-4" />
      WhatsApp पर भेजें
    </a>
  );
}
