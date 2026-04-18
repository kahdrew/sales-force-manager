"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Building2,
  Users,
  Target,
  Calendar,
  TrendingUp,
  BarChart3,
  Search,
  CreditCard,
  GraduationCap,
  Trophy,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: "MAIN",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Pipeline", href: "/pipeline", icon: TrendingUp },
      { label: "Forecasting", href: "/forecasting", icon: BarChart3 },
    ],
  },
  {
    title: "CRM",
    items: [
      { label: "Accounts", href: "/accounts", icon: Building2 },
      { label: "Contacts", href: "/contacts", icon: Users },
      { label: "Opportunities", href: "/opportunities", icon: Target },
      { label: "Meetings", href: "/meetings", icon: Calendar },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Deal Inspections", href: "/inspections", icon: Search },
      { label: "Value Cards", href: "/value-cards", icon: CreditCard },
      { label: "Coaching", href: "/coaching", icon: GraduationCap },
      { label: "Win/Loss", href: "/win-loss", icon: Trophy },
    ],
  },
];

// Flat navItems for backward compat
const navItems: NavItem[] = navSections.flatMap((s) => s.items);

function isActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(href + "/");
}

export default function AppShell({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 lg:hidden",
          "hidden"
        )}
      />

      <aside
        data-testid="sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#18181b] text-zinc-100 transition-all duration-300",
          collapsed ? "w-16" : "w-64",
          "hidden lg:flex"
        )}
      >
        {/* Logo / Header */}
        <div className="flex h-14 items-center justify-between px-4">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2.5">
              <span className="text-lg font-semibold tracking-tight text-white">
                SalesForce
              </span>
            </Link>
          )}
          {collapsed && (
            <Link href="/" className="mx-auto">
              <span className="text-lg font-bold text-white">S</span>
            </Link>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-2" role="navigation" aria-label="Main navigation">
          {navSections.map((section, sectionIdx) => (
            <div key={section.title} className={cn(sectionIdx > 0 && "mt-6")}>
              {!collapsed && (
                <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  {section.title}
                </div>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                          active
                            ? "bg-indigo-600/90 text-white border-l-2 border-indigo-400"
                            : "text-zinc-400 hover:text-white hover:bg-zinc-800/50 border-l-2 border-transparent"
                        )}
                        aria-current={active ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                      >
                        <Icon className="h-[18px] w-[18px] shrink-0" />
                        {!collapsed && <span>{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-zinc-800/60 px-3 py-3">
          {!collapsed && (
            <div className="mb-2 px-3 text-[11px] text-zinc-600">v1.0</div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex w-full items-center justify-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition-all duration-150 hover:bg-zinc-800/50 hover:text-zinc-100"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-[18px] w-[18px] shrink-0" />
            ) : (
              <>
                <ChevronLeft className="h-[18px] w-[18px] shrink-0" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile bottom bar */}
      <nav
        data-testid="mobile-nav"
        className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-zinc-200 bg-white py-2 lg:hidden"
        role="navigation"
        aria-label="Mobile navigation"
      >
        {navItems.slice(0, 5).map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-2 py-1 text-xs font-medium transition-colors",
                active ? "text-indigo-600" : "text-zinc-500 hover:text-zinc-900"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <Link
          href="/pipeline"
          className={cn(
            "flex flex-col items-center gap-0.5 px-2 py-1 text-xs font-medium transition-colors",
            isActive(pathname, "/pipeline")
              ? "text-indigo-600"
              : "text-zinc-500 hover:text-zinc-900"
          )}
          aria-label="More"
        >
          <BarChart3 className="h-5 w-5" />
          <span>More</span>
        </Link>
      </nav>

      {/* Main content with responsive padding */}
      <main
        className={cn(
          "min-h-screen transition-all duration-300 pb-16 lg:pb-0",
          collapsed ? "lg:pl-16" : "lg:pl-64"
        )}
      >
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </>
  );
}

export { navItems, isActive };
export type { NavItem };
