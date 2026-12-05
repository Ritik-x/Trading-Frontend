"use client";

import React, { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { MarketStatusBadge } from "@/components/ui/Badge";
import { TradeModal } from "@/components/orders/TradeModal";
import { AddToWatchlistModal } from "@/components/watchlist/AddToWatchlistModal";
import { Instrument, OrderSide, Quote } from "@/types";
import { marketService } from "@/services/market.service";
import {
  formatCurrency,
  formatPercent,
  formatDate,
  getPnLColor,
  formatNumber,
} from "@/lib/utils";
import {
  ArrowLeft,
  RefreshCw,
  Bookmark,
  Activity,
  ShieldAlert,
} from "lucide-react";

interface StockDetailPageProps {
  params: Promise<{
    exchange: string;
    symbol: string;
  }>;
}

export default function StockDetailPage({ params }: StockDetailPageProps) {
  const unwrappedParams = use(params);
  const exchange = decodeURIComponent(unwrappedParams.exchange).toUpperCase();
  const symbol = decodeURIComponent(unwrappedParams.symbol).toUpperCase();

  const [instrument, setInstrument] = useState<Instrument | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [tradeSide, setTradeSide] = useState<OrderSide>("BUY");
  const [isWatchlistModalOpen, setIsWatchlistModalOpen] = useState(false);

  const loadStockData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [instRes, quoteRes] = await Promise.allSettled([
        marketService.getStockBySymbol(exchange, symbol),
        marketService.getQuote(exchange, symbol),
      ]);

      if (instRes.status === "fulfilled" && instRes.value.data) {
        setInstrument(instRes.value.data);
      } else {
        setError("Instrument details could not be found.");
      }

      if (quoteRes.status === "fulfilled" && quoteRes.value.data) {
        setQuote(quoteRes.value.data);
      }
    } catch {
      setError("Failed to load instrument information.");
    } finally {
      setIsLoading(false);
    }
  }, [exchange, symbol]);

  useEffect(() => {
    loadStockData();
  }, [loadStockData]);

  const handleRefreshQuote = async () => {
    setIsRefreshing(true);
    try {
      const res = await marketService.refreshQuote(exchange, symbol);
      if (res.data) {
        setQuote(res.data);
      }
    } catch {
      // Refresh error
    } finally {
      setIsRefreshing(false);
    }
  };

  const openTrade = (side: OrderSide) => {
    setTradeSide(side);
    setIsTradeModalOpen(true);
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="py-24 text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-500 mb-3" />
          <p className="text-zinc-400 text-sm">Loading stock details for {symbol}...</p>
        </div>
      </AppLayout>
    );
  }

  if (error || !instrument) {
    return (
      <AppLayout>
        <div className="max-w-xl mx-auto py-16 text-center space-y-4">
          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/40 text-rose-300">
            {error || "Stock not found"}
          </div>
          <Link href="/markets">
            <Button variant="secondary">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Markets
            </Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  // Calculate high/low range progress if available
  const high = quote?.high_price ? parseFloat(quote.high_price) : 0;
  const low = quote?.low_price ? parseFloat(quote.low_price) : 0;
  const current = quote?.last_price ? parseFloat(quote.last_price) : 0;
  const rangePercent =
    high > low && current >= low ? Math.min(100, Math.max(0, ((current - low) / (high - low)) * 100)) : 50;

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Back navigation */}
        <Link
          href="/markets"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Markets
        </Link>

        {/* Stock Header Card */}
        <div className="bg-[#111827] border border-zinc-800/90 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-extrabold tracking-tight text-white">
                  {instrument.symbol}
                </h1>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-zinc-800 text-zinc-300">
                  {instrument.exchange}
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-blue-950/40 text-blue-400 border border-blue-800/40">
                  {instrument.instrument_type}
                </span>
                <MarketStatusBadge status={quote?.market_status} />
              </div>
              <p className="text-sm text-zinc-400 mt-1 font-medium">
                {instrument.company_name}
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="md"
                onClick={handleRefreshQuote}
                isLoading={isRefreshing}
              >
                <RefreshCw className="w-4 h-4 mr-1.5" />
                Refresh Quote
              </Button>

              <Button
                variant="secondary"
                size="md"
                onClick={() => setIsWatchlistModalOpen(true)}
              >
                <Bookmark className="w-4 h-4 mr-1.5" />
                Watchlist
              </Button>

              <Button
                variant="primary"
                size="md"
                onClick={() => openTrade("BUY")}
              >
                BUY
              </Button>

              <Button
                variant="danger"
                size="md"
                onClick={() => openTrade("SELL")}
              >
                SELL
              </Button>
            </div>
          </div>

          {/* Price Snapshot */}
          <div className="mt-6 pt-6 border-t border-zinc-800/80 flex flex-wrap items-baseline gap-4">
            <span className="text-4xl font-black text-white tracking-tight">
              {formatCurrency(quote?.last_price)}
            </span>
            {quote?.price_change && (
              <div
                className={`flex items-center gap-1.5 text-base font-bold ${getPnLColor(
                  quote.price_change
                )}`}
              >
                <span>{quote.price_change.startsWith("-") ? "" : "+"}</span>
                <span>{formatCurrency(quote.price_change, "₹")}</span>
                <span>({formatPercent(quote.change_percent)})</span>
              </div>
            )}
            {quote?.last_updated_at && (
              <span className="text-xs text-zinc-500 ml-auto">
                Last quote update: {formatDate(quote.last_updated_at)}
              </span>
            )}
          </div>
        </div>

        {/* Intraday Range Bar */}
        {quote?.low_price && quote?.high_price && (
          <div className="bg-[#111827] border border-zinc-800/90 rounded-2xl p-6 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
              <span>Day Low: {formatCurrency(quote.low_price)}</span>
              <span className="text-zinc-200">
                Current: {formatCurrency(quote.last_price)}
              </span>
              <span>Day High: {formatCurrency(quote.high_price)}</span>
            </div>
            <div className="relative h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                style={{ width: `${rangePercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Market Statistics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-[#111827] border border-zinc-800/80 rounded-xl p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block">
              Open Price
            </span>
            <span className="text-lg font-bold text-zinc-100 mt-1 block">
              {formatCurrency(quote?.open_price)}
            </span>
          </div>

          <div className="bg-[#111827] border border-zinc-800/80 rounded-xl p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block">
              Previous Close
            </span>
            <span className="text-lg font-bold text-zinc-100 mt-1 block">
              {formatCurrency(quote?.previous_close)}
            </span>
          </div>

          <div className="bg-[#111827] border border-zinc-800/80 rounded-xl p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block">
              Day High
            </span>
            <span className="text-lg font-bold text-emerald-400 mt-1 block">
              {formatCurrency(quote?.high_price)}
            </span>
          </div>

          <div className="bg-[#111827] border border-zinc-800/80 rounded-xl p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block">
              Day Low
            </span>
            <span className="text-lg font-bold text-rose-400 mt-1 block">
              {formatCurrency(quote?.low_price)}
            </span>
          </div>

          <div className="bg-[#111827] border border-zinc-800/80 rounded-xl p-4 col-span-2 sm:col-span-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block">
              Volume (Shares)
            </span>
            <span className="text-lg font-bold text-zinc-100 mt-1 block">
              {formatNumber(quote?.volume, 0)}
            </span>
          </div>
        </div>

        {/* Chart notice - per instructions: "If historical price data is unavailable, show an appropriate message rather than fabricated chart data." */}
        <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-8 text-center space-y-3">
          <Activity className="w-8 h-8 text-zinc-600 mx-auto" />
          <h3 className="text-base font-semibold text-zinc-300">
            Real-Time Snapshot Mode
          </h3>
          <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
            Historical candlestick streaming is not populated by the upstream quote
            feed. Live snapshot metrics (Open, High, Low, Previous Close, and Volume)
            are displayed accurately above.
          </p>
        </div>

        {/* Paper Trading Information Disclaimer */}
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-zinc-400 leading-relaxed">
            Simulated paper trading only. When placing orders, ensure the quote
            status is LIVE. Click <strong>Refresh Quote</strong> above to sync the
            latest market prices directly from NSE.
          </p>
        </div>
      </div>

      <TradeModal
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        instrument={instrument}
        initialSide={tradeSide}
        onOrderSuccess={() => {
          handleRefreshQuote();
        }}
      />

      <AddToWatchlistModal
        isOpen={isWatchlistModalOpen}
        onClose={() => setIsWatchlistModalOpen(false)}
        instrument={instrument}
      />
    </AppLayout>
  );
}
