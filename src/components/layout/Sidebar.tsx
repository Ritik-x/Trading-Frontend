"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  Bookmark,
  Briefcase,
  History,
  ShieldAlert,
} from "lucide-react";
import NextLink from "next/link";

interface SidebarProps {
  onCloseMobile?: () => void;
}

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Markets", href: "/markets", icon: TrendingUp },
  { label: "Watchlist", href: "/watchlist", icon: Bookmark },
  { label: "Portfolio", href: "/portfolio", icon: Briefcase },
  { label: "Orders", href: "/orders", icon: History },
];

export function Sidebar({ onCloseMobile }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#0D121F] border-r border-zinc-800/80 flex flex-col h-full select-none">
      {/* Brand & Mode Tag */}
      <div className="p-5 border-b border-zinc-800/80">
        <NextLink
          href="/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-700 to-indigo-500 flex items-center justify-center font-black text-white text-lg tracking-wider shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            X
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold tracking-tight text-white">
                Trade<span className="text-blue-500">X</span>
              </span>
            </div>
            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 uppercase tracking-widest">
              Paper Trading
            </span>
          </div>
        </NextLink>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
        <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Trading Menu
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <NextLink
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/40"
              }`}
            >
              <Icon
                className={`w-4 h-4 ${
                  isActive ? "text-blue-400" : "text-zinc-500"
                }`}
              />
              {item.label}
            </NextLink>
          );
        })}
      </nav>

      {/* Platform Disclaimer Footer */}
      <div className="p-4 m-3 rounded-lg bg-zinc-900/80 border border-zinc-800/80">
        <div className="flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Simulated environment with virtual funds. Real funds are never at risk.
          </p>
        </div>
      </div>
    </aside>
  );
}
