"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import gsap from "gsap";
import { Search, Menu, X, Sun, Moon, User, Bookmark, LogOut, LayoutDashboard, Download, ArrowRight } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils/cn";
import { useSiteLocale } from "@/lib/hooks/use-site-locale";
import { siteT } from "@/lib/i18n/site-dictionary";
import { useInstallPrompt } from "@/lib/hooks/use-install-prompt";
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
  const logoRef = useRef<HTMLSpanElement>(null);
  const { canInstall, promptInstall } = useInstallPrompt();
  const pathname = usePathname();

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

  const navItems = [
    ...categories.map((c) => ({ href: `/category/${c.slug}`, label: isEn && c.nameEn ? c.nameEn : c.nameHi })),
    { href: "/videos", label: siteT(locale, "वीडियो") },
    { href: "/gallery", label: siteT(locale, "फोटो गैलरी") },
    { href: "/horoscope", label: siteT(locale, "राशिफल") },
  ];

  // /category/business should count as active on /category/business/some-article
  // too (not just an exact match), but never match "/" or an unrelated route
  // that merely starts with the same characters.
  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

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
            className="shrink-0 p-2 -ml-1.5 text-ink-700 dark:text-ink-200"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={siteT(locale, "मेनू खोलें")}
          >
            {menuOpen ? <X className="w-6 h-6 shrink-0" /> : <Menu className="w-6 h-6 shrink-0" />}
          </button>
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="relative w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full overflow-hidden ring-2 ring-brand-600/30">
              <Image src="/icon.png" alt="हिंदी समाचार" fill sizes="40px" className="object-cover" priority />
            </span>
            <span
              ref={logoRef}
              className="hidden sm:inline font-display font-extrabold text-xl md:text-2xl text-brand-600 tracking-tight whitespace-nowrap"
            >
              हिंदी<span className="text-ink-900 dark:text-white">समाचार</span>
            </span>
          </Link>
        </div>

        {/* shrink-0 on every control below: a cramped header must never
            silently squash these icons/buttons down to unreadable sizes —
            better to let them keep their true size and, if truly out of
            room, wrap than to render a near-invisible 3px icon. */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <LanguageToggle className="hidden sm:flex shrink-0 mr-0.5 sm:mr-1" compact />
          <button
            onClick={() => setSearchOpen((v) => !v)}
            className="hidden lg:inline-flex shrink-0 p-2 rounded-full hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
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

          {canInstall && (
            <button
              onClick={() => promptInstall()}
              className="shrink-0 flex items-center gap-1 sm:gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold px-2.5 sm:px-3.5 py-2 rounded-full transition-colors whitespace-nowrap"
              aria-label="ऐप इंस्टॉल करें"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span className="hidden xs:inline">{isEn ? "Get App" : "ऐप पाएं"}</span>
            </button>
          )}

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
              className="shrink-0 flex items-center justify-center w-9 h-9 sm:w-auto sm:h-auto sm:gap-1.5 bg-ink-100 dark:bg-ink-800 sm:bg-brand-600 sm:hover:bg-brand-700 text-ink-700 dark:text-ink-200 sm:text-white text-xs sm:text-sm font-semibold sm:px-4 sm:py-2 rounded-full transition-colors whitespace-nowrap"
              aria-label={siteT(locale, "लॉगिन")}
            >
              <User className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{siteT(locale, "लॉगिन")}</span>
            </Link>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="hidden lg:block border-t border-ink-100 dark:border-ink-800 bg-background">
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

      {/* Category nav — desktop */}
      <nav className="hidden lg:block border-t border-ink-100 dark:border-ink-800">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 h-11 overflow-x-auto">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "px-3 py-1.5 text-sm whitespace-nowrap rounded-md transition-colors",
                  active
                    ? "font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/40"
                    : "font-medium text-ink-600 dark:text-ink-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-ink-50 dark:hover:bg-ink-800"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Category pill strip — mobile/tablet: always visible, no need to
          open the hamburger drawer just to jump to a section. */}
      <div className="lg:hidden border-t border-ink-100 dark:border-ink-800 bg-background">
        <div className="flex items-center gap-2 px-3 py-2 overflow-x-auto scrollbar-hide">
          <Link
            href="/"
            className="shrink-0 flex items-center gap-1.5 pl-2.5 pr-3 py-1.5 rounded-full bg-brand-600 text-white text-xs font-bold whitespace-nowrap"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
            </span>
            {siteT(locale, "ताज़ा खबरें")}
          </Link>
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "shrink-0 px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors",
                  active
                    ? "font-bold bg-brand-600 text-white"
                    : "font-semibold bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-200 dark:hover:bg-ink-700"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Quick search — routes to the same /search page as the desktop
            search icon; not a conversational/AI assistant, just a styled
            shortcut into existing site search. */}
        <form action="/search" className="px-3 pb-2.5">
          <div className="flex items-center gap-2 bg-ink-100 dark:bg-ink-800 rounded-full pl-4 pr-1.5 py-1.5">
            <Search className="w-4 h-4 shrink-0 text-ink-400" />
            <input
              name="q"
              placeholder={isEn ? "Search news..." : "समाचार खोजें..."}
              className="flex-1 min-w-0 bg-transparent text-sm focus:outline-none placeholder:text-ink-400"
            />
            <button
              type="submit"
              aria-label={siteT(locale, "खोजें")}
              className="shrink-0 w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>

      {/* Full mobile menu — opened from the hamburger; covers everything
          the quick pill strip above doesn't (account actions, theme/
          language, less-common links), rather than duplicating it. */}
      {menuOpen && (
        <div className="lg:hidden border-t border-ink-100 dark:border-ink-800 bg-background px-4 py-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "px-3 py-2 text-sm rounded-md hover:bg-ink-50 dark:hover:bg-ink-800",
                  active ? "font-bold text-brand-600 dark:text-brand-400" : "font-medium"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="flex items-center gap-2 px-3 py-2 mt-1 border-t border-ink-100 dark:border-ink-800 pt-3">
            <LanguageToggle compact />
            <button
              onClick={toggle}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink-100 dark:bg-ink-800 text-sm font-medium"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {isEn ? "Theme" : "थीम"}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
