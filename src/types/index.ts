export type MarketStatus = "LIVE" | "STALE" | "CLOSED";
export type OrderSide = "BUY" | "SELL";
export type OrderStatus = "PENDING" | "EXECUTED" | "REJECTED" | "CANCELLED";

export interface User {
  id: string;
  full_name: string;
  email: string;
  status: string;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  refresh_token_expires_in: number;
  user: User;
}

export interface Instrument {
  id: string;
  symbol: string;
  company_name: string;
  exchange: "NSE" | "BSE" | string;
  instrument_type: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  instrument_id: string;
  last_price: string | null;
  open_price: string | null;
  high_price: string | null;
  low_price: string | null;
  previous_close: string | null;
  volume: number;
  price_change: string | null;
  change_percent: string | null;
  market_status: MarketStatus | string;
  last_updated_at: string | null;
}

export interface Watchlist {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface WatchlistStock {
  instrument_id: string;
  symbol: string;
  company_name: string;
  exchange: string;
  last_price: string | null;
  price_change: string | null;
  change_percent: string | null;
  market_status: MarketStatus | string;
  last_updated_at: string | null;
}

export interface Order {
  id: string;
  user_id: string;
  instrument_id: string;
  side: OrderSide;
  order_type: "MARKET" | string;
  quantity: number;
  price_at_order: string;
  execution_price: string | null;
  total_amount: string | null;
  status: OrderStatus;
  rejection_reason: string | null;
  idempotency_key: string | null;
  created_at: string;
  updated_at: string;
  executed_at: string | null;
}

export interface PlaceOrderPayload {
  instrument_id: string;
  side: OrderSide;
  quantity: number;
}

export interface PortfolioPosition {
  instrument_id: string;
  symbol: string;
  company_name: string;
  exchange: string;
  quantity: number;
  average_buy_price: string;
  current_price: string;
  market_value: string;
  invested_value: string;
  unrealized_pnl: string;
  market_status: MarketStatus | string;
}

export interface PortfolioSummary {
  cash_balance: string;
  invested_value: string;
  current_value: string;
  total_portfolio: string;
  unrealized_pnl: string;
  positions: PortfolioPosition[];
}

export interface PaperAccount {
  id: string;
  user_id: string;
  cash_balance: string;
  currency: string;
}

export interface PaperPosition {
  instrument_id: string;
  symbol: string;
  company_name: string;
  exchange: string;
  quantity: number;
  average_buy_price: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  error: string;
}
