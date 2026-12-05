import React from "react";
import { getMarketStatusBadge } from "@/lib/utils";

interface BadgeProps {
  children?: React.ReactNode;
  variant?:
    | "live"
    | "stale"
    | "closed"
    | "buy"
    | "sell"
    | "pending"
    | "executed"
    | "cancelled"
    | "rejected"
    | "neutral";
  className?: string;
}

export function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  const variantStyles = {
    live: "bg-emerald-950/40 text-emerald-400 border-emerald-800/50",
    stale: "bg-amber-950/40 text-amber-400 border-amber-800/50",
    closed: "bg-zinc-800/60 text-zinc-400 border-zinc-700/50",
    buy: "bg-emerald-950/40 text-emerald-400 border-emerald-800/50",
    sell: "bg-rose-950/40 text-rose-400 border-rose-800/50",
    pending: "bg-blue-950/40 text-blue-400 border-blue-800/50",
    executed: "bg-emerald-950/40 text-emerald-400 border-emerald-800/50",
    cancelled: "bg-zinc-800/50 text-zinc-400 border-zinc-700/50",
    rejected: "bg-rose-950/40 text-rose-400 border-rose-800/50",
    neutral: "bg-zinc-800/50 text-zinc-300 border-zinc-700/50",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold tracking-wider uppercase border ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function MarketStatusBadge({ status }: { status: string | null | undefined }) {
  const { label, className } = getMarketStatusBadge(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold tracking-wider uppercase border ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          label === "LIVE"
            ? "bg-emerald-400 animate-pulse"
            : label === "STALE"
            ? "bg-amber-400"
            : "bg-zinc-500"
        }`}
      />
      {label}
    </span>
  );
}
