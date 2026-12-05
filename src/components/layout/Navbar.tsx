"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Menu,
  LogOut,
  Wallet,
  User as UserIcon,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthContext";
import { StockSearchModal } from "@/components/market/StockSearchModal";
import { orderService } from "@/services/order.service";
import { formatCurrency } from "@/lib/utils";

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [cashBalance, setCashBalance] = useState<string | null>(null);

  // Fetch paper cash balance for header display
  useEffect(() => {
    orderService
      .getPaperAccount()
      .then((res) => {
        if (res.data?.cash_balance) {
          setCashBalance(res.data.cash_balance);
        }
      })
      .catch(() => {});
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <>
      <header className="h-16 bg-[#0D121F]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 md:hidden"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Quick Search Bar */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 text-xs w-48 sm:w-64 transition-all"
          >
            <Search className="w-3.5 h-3.5 text-zinc-500" />
            <span className="flex-1 text-left truncate">Search stocks...</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-400 font-mono border border-zinc-700/60">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-4">
          {/* Paper Cash Balance Pill */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800/80">
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            <div className="text-left">
              <span className="block text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
                Virtual Cash
              </span>
              <span className="block text-xs font-bold text-emerald-400">
                {cashBalance !== null ? formatCurrency(cashBalance) : "₹10,00,000.00"}
              </span>
            </div>
          </div>

          {/* User Profile & Menu */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-zinc-800/60 transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-semibold text-xs">
                {user?.full_name ? user.full_name[0].toUpperCase() : <UserIcon className="w-4 h-4" />}
              </div>
              <div className="hidden md:block text-left">
                <span className="block text-xs font-medium text-zinc-200 leading-tight">
                  {user?.full_name || "Trader"}
                </span>
                <span className="block text-[10px] text-zinc-500 leading-tight">
                  {user?.email || ""}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-500 hidden md:block" />
            </button>

            {isUserMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsUserMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#111827] border border-zinc-800 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-2 border-b border-zinc-800/80 mb-1">
                    <p className="text-xs font-semibold text-zinc-200">
                      {user?.full_name}
                    </p>
                    <p className="text-[11px] text-zinc-500 truncate">{user?.email}</p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-950/40 text-emerald-400 border border-emerald-800/40">
                      Verified Account
                    </span>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-950/30 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <StockSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
