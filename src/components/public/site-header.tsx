"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import gsap from "gsap";
import { Search, Menu, X, Sun, Moon, User, Bookmark, LogOut, LayoutDashboard } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils/cn";
import { useSiteLocale } from "@/lib/hooks/use-site-locale";
import { siteT } from "@/lib/i18n/site-dictionary";
import { LanguageToggle } from "./language-toggle";

type NavCategory = { nameHi: string; nameEn?: string; slug: string };

export function SiteHeader({ categories }: { categories: NavCategory[] }) {
  const { data: session } = useSession();
  const { theme, toggle } = useTheme();
  const [locale] = useSiteLocale();
  const isEn = locale === "en";
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!logoRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    gsap.fromTo(
      logoRef.current,
      { opacity: 0, y: -10, letterSpacing: "0.3em" },
      { opacity: 1, y: 0, letterSpacing: "0em", duration: 1, ease: "power3.out" }
    );
  }, []);

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-50 transition-all duration-300 bg-background/95 backdrop-blur-md border-b-2 border-brand-600",
        scrolled && "shadow-sm shadow-black/20"
      )}
    >
      {/* Top bar */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 flex items-center justify-between h-16 gap-1">
        <div className="flex items-center gap-1 sm:gap-3 min-w-0 shrink-0">
          <button
            className="lg:hidden shrink-0 p-2 -ml-1.5 text-ink-700 dark:text-ink-200"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={siteT(locale, "मेनू खोलें")}
          >
            {menuOpen ? <X className="w-6 h-6 shrink-0" /> : <Menu className="w-6 h-6 shrink-0" />}
          </button>
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div
              ref={logoRef}
              className="font-display font-extrabold text-xl sm:text-2xl md:text-3xl text-brand-600 tracking-tight whitespace-nowrap"
            >
              हिंदी<span className="text-ink-900 dark:text-white">समाचार</span>
            </div>
          </Link>
        </div>

        {/* shrink-0 on every control below: a cramped header must never
            silently squash these icons/buttons down to unreadable sizes —
            better to let them keep their true size and, if truly out of
            room, wrap than to render a near-invisible 3px icon. */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <LanguageToggle className="shrink-0 mr-0.5 sm:mr-1" compact />
          <button
            onClick={() => setSearchOpen((v) => !v)}
            className="shrink-0 p-2 rounded-full hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
            aria-label={siteT(locale, "खोजें")}
          >
            <Search className="w-5 h-5 shrink-0" />
          </button>
          <button
            onClick={toggle}
            className="hidden xs:inline-flex shrink-0 p-2 rounded-full hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
            aria-label="थीम बदलें"
          >
            {theme === "dark" ? <Sun className="w-5 h-5 shrink-0" /> : <Moon className="w-5 h-5 shrink-0" />}
          </button>

          {session?.user ? (
            <div className="relative shrink-0">
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-2 p-1 sm:p-1.5 sm:pr-3 rounded-full hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
              >
                <span className="w-7 h-7 shrink-0 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-bold">
                  {session.user.name?.[0] ?? "U"}
                </span>
                <span className="hidden md:inline text-sm font-medium">{session.user.name}</span>
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-ink-900 border border-ink-100 dark:border-ink-800 rounded-xl shadow-xl py-2 animate-in fade-in slide-in-from-top-2">
                  <Link href="/account/bookmarks" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-800">
                    <Bookmark className="w-4 h-4" /> {isEn ? "Saved Articles" : "सहेजे गए लेख"}
                  </Link>
                  {(session.user as { role?: string }).role &&
                    ["reporter", "editor", "administrator", "super-administrator"].includes(
                      (session.user as { role?: string }).role ?? ""
                    ) && (
                      <Link href="/admin" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-800">
                        <LayoutDashboard className="w-4 h-4" /> {isEn ? "Admin Panel" : "एडमिन पैनल"}
                      </Link>
                    )}
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-brand-600 hover:bg-ink-50 dark:hover:bg-ink-800"
                  >
                    <LogOut className="w-4 h-4" /> {isEn ? "Log out" : "लॉग आउट"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="shrink-0 flex items-center gap-1 sm:gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold px-2.5 sm:px-4 py-2 rounded-full transition-colors whitespace-nowrap"
            >
              <User className="w-4 h-4 shrink-0" /> {siteT(locale, "लॉगिन")}
            </Link>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-ink-100 dark:border-ink-800 bg-background">
          <form action="/search" className="max-w-3xl mx-auto px-4 py-3 flex gap-2">
            <input
              name="q"
              autoFocus
              placeholder={isEn ? "Search news..." : "समाचार खोजें..."}
              className="flex-1 px-4 py-2 rounded-full border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button className="px-5 py-2 bg-brand-600 text-white rounded-full font-semibold">{siteT(locale, "खोजें")}</button>
          </form>
        </div>
      )}

      {/* Category nav */}
      <nav className="hidden lg:block border-t border-ink-100 dark:border-ink-800">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 h-11 overflow-x-auto">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="px-3 py-1.5 text-sm font-medium text-ink-600 dark:text-ink-300 hover:text-brand-600 dark:hover:text-brand-400 whitespace-nowrap rounded-md hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
            >
              {isEn && c.nameEn ? c.nameEn : c.nameHi}
            </Link>
          ))}
          <Link
            href="/videos"
            className="px-3 py-1.5 text-sm font-medium text-ink-600 dark:text-ink-300 hover:text-brand-600 whitespace-nowrap rounded-md hover:bg-ink-50 dark:hover:bg-ink-800"
          >
            {siteT(locale, "वीडियो")}
          </Link>
          <Link
            href="/gallery"
            className="px-3 py-1.5 text-sm font-medium text-ink-600 dark:text-ink-300 hover:text-brand-600 whitespace-nowrap rounded-md hover:bg-ink-50 dark:hover:bg-ink-800"
          >
            {siteT(locale, "फोटो गैलरी")}
          </Link>
          <Link
            href="/horoscope"
            className="px-3 py-1.5 text-sm font-medium text-ink-600 dark:text-ink-300 hover:text-brand-600 whitespace-nowrap rounded-md hover:bg-ink-50 dark:hover:bg-ink-800"
          >
            {siteT(locale, "राशिफल")}
          </Link>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-ink-100 dark:border-ink-800 bg-background px-4 py-3 flex flex-col gap-1">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              onClick={() => setMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium rounded-md hover:bg-ink-50 dark:hover:bg-ink-800"
            >
              {isEn && c.nameEn ? c.nameEn : c.nameHi}
            </Link>
          ))}
          <Link
            href="/videos"
            onClick={() => setMenuOpen(false)}
            className="px-3 py-2 text-sm font-medium rounded-md hover:bg-ink-50 dark:hover:bg-ink-800"
          >
            {siteT(locale, "वीडियो")}
          </Link>
          <Link
            href="/gallery"
            onClick={() => setMenuOpen(false)}
            className="px-3 py-2 text-sm font-medium rounded-md hover:bg-ink-50 dark:hover:bg-ink-800"
          >
            {siteT(locale, "फोटो गैलरी")}
          </Link>
          <Link
            href="/horoscope"
            onClick={() => setMenuOpen(false)}
            className="px-3 py-2 text-sm font-medium rounded-md hover:bg-ink-50 dark:hover:bg-ink-800"
          >
            {siteT(locale, "राशिफल")}
          </Link>
        </div>
      )}
    </header>
  );
}
