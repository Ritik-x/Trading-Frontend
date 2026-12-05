export function formatCurrency(
  value: number | string | null | undefined,
  currency = "₹"
): string {
  if (value === null || value === undefined || value === "") return `${currency}0.00`;
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return `${currency}0.00`;
  return `${currency}${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNumber(
  value: number | string | null | undefined,
  decimals = 2
): string {
  if (value === null || value === undefined || value === "") return "0.00";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "0.00";
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPercent(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "0.00%";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "0.00%";
  const prefix = num > 0 ? "+" : "";
  return `${prefix}${num.toFixed(2)}%`;
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateString;
  }
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "ord_" + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

export function getPnLColor(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return "text-zinc-400";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num) || num === 0) return "text-zinc-400";
  return num > 0 ? "text-emerald-400" : "text-rose-400";
}

export function getPnLBg(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return "bg-zinc-800/40 text-zinc-400 border-zinc-700/50";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num) || num === 0) return "bg-zinc-800/40 text-zinc-400 border-zinc-700/50";
  return num > 0
    ? "bg-emerald-950/30 text-emerald-400 border-emerald-800/40"
    : "bg-rose-950/30 text-rose-400 border-rose-800/40";
}

export function getMarketStatusBadge(status: string | null | undefined): {
  label: string;
  className: string;
} {
  const normalized = (status || "").toUpperCase();
  if (normalized === "LIVE") {
    return {
      label: "LIVE",
      className: "bg-emerald-950/40 text-emerald-400 border-emerald-700/50",
    };
  }
  if (normalized === "STALE") {
    return {
      label: "STALE",
      className: "bg-amber-950/40 text-amber-400 border-amber-700/50",
    };
  }
  return {
    label: "CLOSED",
    className: "bg-zinc-800/60 text-zinc-400 border-zinc-700/50",
  };
}
