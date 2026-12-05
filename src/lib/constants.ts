export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "tradex_access_token",
  REFRESH_TOKEN: "tradex_refresh_token",
  USER: "tradex_user",
} as const;

export const APP_CONFIG = {
  APP_NAME: "TradeX",
  PLATFORM_MODE: "PAPER TRADING",
  DISCLAIMER:
    "TradeX is a simulated paper-trading platform. No real capital or securities transactions are involved.",
  DEFAULT_CURRENCY: "INR",
  CURRENCY_SYMBOL: "₹",
} as const;
