"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { canSee, type RoleSlug } from "@/lib/auth/permissions";
import {
  LayoutDashboard, Newspaper, FolderTree, Tags, Users, Image as ImageIcon,
  Megaphone, Mail, MessageSquare, LayoutTemplate, Search, Settings,
  ScrollText, Shield,
} from "lucide-react";

const NAV = [
  { key: "dashboard", href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { key: "articles", href: "/admin/articles", label: "Articles", icon: Newspaper },
  { key: "categories", href: "/admin/categories", label: "Categories", icon: FolderTree },
  { key: "tags", href: "/admin/tags", label: "Tags", icon: Tags },
  { key: "media", href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { key: "comments", href: "/admin/comments", label: "Comments", icon: MessageSquare },
  { key: "users", href: "/admin/users", label: "Users & Roles", icon: Users },
  { key: "ads", href: "/admin/ads", label: "Advertisements", icon: Megaphone },
  { key: "newsletter", href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { key: "homepage", href: "/admin/homepage", label: "Homepage Layout", icon: LayoutTemplate },
  { key: "seo", href: "/admin/seo", label: "SEO", icon: Search },
  { key: "settings", href: "/admin/settings", label: "Settings", icon: Settings },
  { key: "logs", href: "/admin/logs", label: "Activity Logs", icon: ScrollText },
] as const;

export function AdminSidebar({ role }: { role: RoleSlug }) {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 bg-ink-950 text-ink-300 min-h-screen flex flex-col">
      <div className="h-16 flex items-center px-5 border-b border-ink-800">
        <Shield className="w-5 h-5 text-brand-500 mr-2" />
        <span className="font-semibold text-white">Hindi News Admin</span>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {NAV.filter((item) => canSee(item.key as never, role)).map((item) => {
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active ? "bg-brand-600 text-white" : "hover:bg-ink-900 text-ink-300 hover:text-white"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-ink-800 text-xs text-ink-500">
        Role: <span className="text-ink-200 font-medium capitalize">{role.replace("-", " ")}</span>
      </div>
    </aside>
  );
}
