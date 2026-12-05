"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { MarketStatusBadge } from "@/components/ui/Badge";
import { TradeModal } from "@/components/orders/TradeModal";
import { AddToWatchlistModal } from "@/components/watchlist/AddToWatchlistModal";
import { Instrument, OrderSide, Quote } from "@/types";
import { marketService } from "@/services/market.service";
import { formatCurrency, formatPercent, getPnLColor } from "@/lib/utils";
import {
  TrendingUp,
  Search,
  RefreshCw,
  Bookmark,
  ChevronRight,
  Filter,
} from "lucide-react";

export default function MarketsPage() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExchange, setSelectedExchange] = useState<string>("ALL");
  const [refreshingSymbols, setRefreshingSymbols] = useState<Record<string, boolean>>({});

  // Modals state
  const [tradeModalStock, setTradeModalStock] = useState<Instrument | null>(null);
  const [tradeModalSide, setTradeModalSide] = useState<OrderSide>("BUY");
  const [watchlistModalStock, setWatchlistModalStock] = useState<Instrument | null>(null);

  const fetchStocks = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await marketService.getAllStocks();
      if (res.data) {
        setInstruments(res.data);
        // Pre-fetch quotes for visible stocks
        res.data.slice(0, 15).forEach((stock) => {
          marketService
            .getQuote(stock.exchange, stock.symbol)
            .then((qRes) => {
              if (qRes.data) {
                setQuotes((prev) => ({
                  ...prev,
                  [`${stock.exchange}:${stock.symbol}`]: qRes.data,
                }));
              }
            })
            .catch(() => {});
        });
      }
    } catch {
      // Handle error gracefully
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStocks();
  }, [fetchStocks]);

  const handleRefreshQuote = async (
    exchange: string,
    symbol: string,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const key = `${exchange}:${symbol}`;
    setRefreshingSymbols((prev) => ({ ...prev, [key]: true }));
    try {
      const res = await marketService.refreshQuote(exchange, symbol);
      if (res.data) {
        setQuotes((prev) => ({
          ...prev,
          [key]: res.data,
        }));
      }
    } catch {
      // Quote refresh error
    } finally {
      setRefreshingSymbols((prev) => ({ ...prev, [key]: false }));
    }
  };

  const openTradeModal = (
    stock: Instrument,
    side: OrderSide,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setTradeModalStock(stock);
    setTradeModalSide(side);
  };

  const openWatchlistModal = (stock: Instrument, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWatchlistModalStock(stock);
  };

  const filteredStocks = instruments.filter((stock) => {
    const matchesSearch =
      stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stock.company_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesExchange =
      selectedExchange === "ALL" || stock.exchange === selectedExchange;
    return matchesSearch && matchesExchange;
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-500" />
              Indian Equities Market
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Browse, monitor, and trade live simulated instruments on NSE & BSE
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchStocks}
            disabled={isLoading}
            className="self-start sm:self-auto"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh List
          </Button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by symbol or company name..."
              className="w-full bg-[#111827] border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-zinc-500 hidden sm:block" />
            {(["ALL", "NSE", "BSE"] as const).map((ex) => (
              <button
                key={ex}
                onClick={() => setSelectedExchange(ex)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                  selectedExchange === ex
                    ? "bg-blue-600/20 text-blue-400 border-blue-500/50"
                    : "bg-[#111827] text-zinc-400 border-zinc-800 hover:bg-zinc-800"
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Stocks Table */}
        <div className="bg-[#111827] border border-zinc-800/80 rounded-xl overflow-hidden shadow-xl">
          {isLoading ? (
            <div className="py-16 text-center text-zinc-500 text-sm">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" />
              Loading stock instruments...
            </div>
          ) : filteredStocks.length === 0 ? (
            <div className="py-16 text-center text-zinc-500 text-sm">
              No instruments match your search criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800/80 bg-zinc-900/50 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-3.5 px-4">Instrument</th>
                    <th className="py-3.5 px-4">Exchange</th>
                    <th className="py-3.5 px-4 text-right">Price</th>
                    <th className="py-3.5 px-4 text-right">Day Change</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40">
                  {filteredStocks.map((stock) => {
                    const quoteKey = `${stock.exchange}:${stock.symbol}`;
                    const quote = quotes[quoteKey];
                    const isRefreshing = !!refreshingSymbols[quoteKey];

                    return (
                      <tr
                        key={stock.id}
                        className="hover:bg-zinc-800/30 transition-colors group"
                      >
                        <td className="py-3.5 px-4">
                          <Link
                            href={`/markets/${stock.exchange}/${stock.symbol}`}
                            className="flex items-center gap-2 group-hover:text-blue-400"
                          >
                            <div>
                              <span className="font-bold text-zinc-100 block">
                                {stock.symbol}
                              </span>
                              <span className="text-xs text-zinc-400 truncate max-w-[180px] sm:max-w-xs block">
                                {stock.company_name}
                              </span>
                            </div>
                          </Link>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-zinc-800 text-zinc-300">
                            {stock.exchange}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right font-semibold text-zinc-100">
                          {quote?.last_price
                            ? formatCurrency(quote.last_price)
                            : "—"}
                        </td>

                        <td className="py-3.5 px-4 text-right font-medium">
                          {quote?.change_percent ? (
                            <span className={getPnLColor(quote.change_percent)}>
                              {formatPercent(quote.change_percent)}
                            </span>
                          ) : (
                            <span className="text-zinc-500">—</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <MarketStatusBadge status={quote?.market_status} />
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={(e) =>
                                handleRefreshQuote(stock.exchange, stock.symbol, e)
                              }
                              title="Refresh Quote"
                              className="p-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
                            >
                              <RefreshCw
                                className={`w-3.5 h-3.5 ${
                                  isRefreshing ? "animate-spin text-blue-400" : ""
                                }`}
                              />
                            </button>

                            <button
                              onClick={(e) => openWatchlistModal(stock, e)}
                              title="Add to Watchlist"
                              className="p-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                            </button>

                            <Button
                              size="sm"
                              variant="primary"
                              onClick={(e) => openTradeModal(stock, "BUY", e)}
                            >
                              BUY
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={(e) => openTradeModal(stock, "SELL", e)}
                            >
                              SELL
                            </Button>

                            <Link
                              href={`/markets/${stock.exchange}/${stock.symbol}`}
                              className="p-1.5 text-zinc-500 hover:text-zinc-200"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <TradeModal
        isOpen={!!tradeModalStock}
        onClose={() => setTradeModalStock(null)}
        instrument={tradeModalStock}
        initialSide={tradeModalSide}
      />

      <AddToWatchlistModal
        isOpen={!!watchlistModalStock}
        onClose={() => setWatchlistModalStock(null)}
        instrument={watchlistModalStock}
      />
    </AppLayout>
  );
}
