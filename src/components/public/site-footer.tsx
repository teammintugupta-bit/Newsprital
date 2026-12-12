import Link from "next/link";
import { FacebookIcon, TwitterIcon, YoutubeIcon, InstagramIcon } from "./social-icons";

export function SiteFooter({ categories }: { categories: { nameHi: string; slug: string }[] }) {
  return (
    <footer className="mt-16 bg-ink-950 text-ink-300">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <div className="font-display font-extrabold text-2xl text-white mb-3">
            हिंदी<span className="text-brand-500">समाचार</span>
          </div>
          <p className="text-sm text-ink-400 max-w-xs">सच्ची खबर, सही समय पर। विश्वसनीय पत्रकारिता के साथ भारत और दुनिया की हर बड़ी खबर।</p>
          <div className="flex gap-3 mt-4">
            <a href="#" aria-label="Facebook" className="p-2 rounded-full bg-ink-900 hover:bg-brand-600 transition-colors"><FacebookIcon /></a>
            <a href="#" aria-label="Twitter" className="p-2 rounded-full bg-ink-900 hover:bg-brand-600 transition-colors"><TwitterIcon /></a>
            <a href="#" aria-label="YouTube" className="p-2 rounded-full bg-ink-900 hover:bg-brand-600 transition-colors"><YoutubeIcon /></a>
            <a href="#" aria-label="Instagram" className="p-2 rounded-full bg-ink-900 hover:bg-brand-600 transition-colors"><InstagramIcon /></a>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">श्रेणियां</h4>
          <ul className="space-y-2 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug}><Link href={`/category/${c.slug}`} className="hover:text-white">{c.nameHi}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">कंपनी</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">हमारे बारे में</Link></li>
            <li><Link href="/contact" className="hover:text-white">संपर्क करें</Link></li>
            <li><Link href="/careers" className="hover:text-white">करियर</Link></li>
            <li><Link href="/advertise" className="hover:text-white">विज्ञापन दें</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">कानूनी</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/privacy" className="hover:text-white">गोपनीयता नीति</Link></li>
            <li><Link href="/terms" className="hover:text-white">नियम व शर्तें</Link></li>
            <li><Link href="/corrections" className="hover:text-white">सुधार नीति</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-900 py-4 text-center text-xs text-ink-500">
        © {new Date().getFullYear()} हिंदी समाचार। सर्वाधिकार सुरक्षित।
      </div>
    </footer>
  );
}
