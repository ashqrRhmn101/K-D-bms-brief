"use client";
import { BarChart3, CalendarCheck, CheckSquare, Coins, Contact, FolderKanban, LayoutDashboard, ListChecks, Search, Share2, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", key: "dashboard", icon: LayoutDashboard },
  { href: "/admin/projects", key: "projects", icon: FolderKanban },
  { href: "/admin/visits", key: "visits", icon: CalendarCheck },
  { href: "/admin/contacts", key: "contacts", icon: Contact },
  { href: "/admin/partners", key: "partners", icon: Coins },
  { href: "/admin/finance", key: "finance", icon: BarChart3 },
  { href: "/admin/operations", key: "operations", icon: Share2 },
  { href: "/admin/tasks", key: "tasks", icon: CheckSquare },
  { href: "/admin/search", key: "search", icon: Search },
  { href: "/admin/content", key: "content", icon: Sparkles },
  { href: "/admin/settings", key: "settings", icon: ShieldCheck },
  { href: "/planning", key: "planning", icon: ListChecks },
] as const;

export type NavKey = (typeof items)[number]["key"];

export function AdminNav({ labels }: { labels: Record<NavKey, string> }) {
  const pathname = usePathname();
  return <nav aria-label="Admin" className="flex flex-col gap-0.5">
    {items.map((item) => {
      const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
      return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-semibold transition ${active ? "bg-[#e9f3ea] text-[#0b5639]" : "text-[#4b6153] hover:bg-[#f1f6f1] hover:text-[#164a33]"}`}>
        <item.icon size={16} strokeWidth={1.8} aria-hidden="true" /><span>{labels[item.key]}</span>
      </Link>;
    })}
  </nav>;
}
