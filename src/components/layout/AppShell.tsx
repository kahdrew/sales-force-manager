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
  Zap,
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
          "fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden",
          "hidden"
        )}
      />

      <aside
        data-testid="sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300",
          "bg-[#0a0a0c] border-r border-zinc-800/50",
          collapsed ? "w-16" : "w-64",
          "hidden lg:flex"
        )}
      >
        {/* Logo / Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-zinc-800/50">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-semibold tracking-tight text-white">
                SalesForce
              </span>
            </Link>
          )}
          {collapsed && (
            <Link href="/" className="mx-auto">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
                <Zap className="h-4 w-4 text-white" />
              </div>
            </Link>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" role="navigation" aria-label="Main navigation">
          {navSections.map((section, sectionIdx) => (
            <div key={section.title} className={cn(sectionIdx > 0 && "mt-6")}>
              {!collapsed && (
                <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                  {section.title}
                </div>
              )}
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                          active
                            ? "bg-violet-500/10 text-violet-400 shadow-sm"
                            : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50"
                        )}
                        aria-current={active ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                      >
                        <Icon 
                          className={cn(
                            "h-[18px] w-[18px] shrink-0 transition-colors",
                            active ? "text-violet-400" : "text-zinc-500 group-hover:text-zinc-300"
                          )} 
                        />
                        {!collapsed && <span>{item.label}</span>}
                        {active && !collapsed && (
                          <div className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400 shadow-sm shadow-violet-400/50" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-zinc-800/50 px-3 py-4">
          {!collapsed && (
            <div className="mb-3 px-3 flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] text-zinc-500">Connected</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
              "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/50",
              collapsed && "justify-center"
            )}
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
        className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-zinc-800 bg-[#0a0a0c]/95 backdrop-blur-lg py-2 lg:hidden"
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
                "flex flex-col items-center gap-1 px-3 py-1.5 text-xs font-medium transition-colors rounded-lg",
                active 
                  ? "text-violet-400 bg-violet-500/10" 
                  : "text-zinc-500 hover:text-zinc-300"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Main content with responsive padding */}
      <main
        className={cn(
          "min-h-screen transition-all duration-300 pb-20 lg:pb-0",
          "bg-[#09090b]",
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
