"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { MarketStatusBadge } from "@/components/ui/Badge";
import { TradeModal } from "@/components/orders/TradeModal";
import { Watchlist, WatchlistStock, OrderSide, Instrument } from "@/types";
import { watchlistService } from "@/services/watchlist.service";
import { marketService } from "@/services/market.service";
import {
  formatCurrency,
  formatPercent,
  getPnLColor,
} from "@/lib/utils";
import {
  Bookmark,
  Plus,
  Trash2,
  RefreshCw,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

export default function WatchlistPage() {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [selectedWatchlist, setSelectedWatchlist] = useState<Watchlist | null>(null);
  const [stocks, setStocks] = useState<WatchlistStock[]>([]);
  const [isLoadingWatchlists, setIsLoadingWatchlists] = useState(true);
  const [isLoadingStocks, setIsLoadingStocks] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New Watchlist modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newWatchlistName, setNewWatchlistName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Trade modal
  const [tradeStock, setTradeStock] = useState<Instrument | null>(null);
  const [tradeSide, setTradeSide] = useState<OrderSide>("BUY");

  // Refreshing symbols map
  const [refreshingSymbols, setRefreshingSymbols] = useState<Record<string, boolean>>({});

  const loadWatchlists = useCallback(async () => {
    setIsLoadingWatchlists(true);
    setError(null);
    try {
      const res = await watchlistService.getAll();
      if (res.data) {
        setWatchlists(res.data);
        if (res.data.length > 0) {
          setSelectedWatchlist((prev) => prev || res.data[0]);
        }
      }
    } catch {
      setError("Failed to load your watchlists.");
    } finally {
      setIsLoadingWatchlists(false);
    }
  }, []);

  useEffect(() => {
    loadWatchlists();
  }, [loadWatchlists]);

  const loadStocks = useCallback(async (watchlistId: string) => {
    setIsLoadingStocks(true);
    try {
      const res = await watchlistService.getStocks(watchlistId);
      if (res.data) {
        setStocks(res.data);
      }
    } catch {
      // Empty stocks or load error
      setStocks([]);
    } finally {
      setIsLoadingStocks(false);
    }
  }, []);

  useEffect(() => {
    if (selectedWatchlist) {
      loadStocks(selectedWatchlist.id);
    } else {
      setStocks([]);
    }
  }, [selectedWatchlist, loadStocks]);

  const handleCreateWatchlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWatchlistName.trim()) return;

    setIsCreating(true);
    try {
      const res = await watchlistService.create(newWatchlistName.trim());
      const created = res.data;
      setWatchlists((prev) => [created, ...prev]);
      setSelectedWatchlist(created);
      setNewWatchlistName("");
      setIsCreateModalOpen(false);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to create watchlist."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleRemoveStock = async (instrumentId: string) => {
    if (!selectedWatchlist) return;
    try {
      await watchlistService.removeStock(selectedWatchlist.id, instrumentId);
      setStocks((prev) => prev.filter((s) => s.instrument_id !== instrumentId));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to remove stock."
      );
    }
  };

  const handleRefreshQuote = async (exchange: string, symbol: string) => {
    const key = `${exchange}:${symbol}`;
    setRefreshingSymbols((prev) => ({ ...prev, [key]: true }));
    try {
      const res = await marketService.refreshQuote(exchange, symbol);
      if (res.data) {
        // Update local stock quote
        setStocks((prev) =>
          prev.map((s) =>
            s.symbol === symbol && s.exchange === exchange
              ? {
                  ...s,
                  last_price: res.data.last_price,
                  price_change: res.data.price_change,
                  change_percent: res.data.change_percent,
                  market_status: res.data.market_status,
                  last_updated_at: res.data.last_updated_at,
                }
              : s
          )
        );
      }
    } catch {
      // Refresh error
    } finally {
      setRefreshingSymbols((prev) => ({ ...prev, [key]: false }));
    }
  };

  const openTrade = (stock: WatchlistStock, side: OrderSide) => {
    const inst: Instrument = {
      id: stock.instrument_id,
      symbol: stock.symbol,
      company_name: stock.company_name,
      exchange: stock.exchange,
      instrument_type: "EQUITY",
      is_active: true,
      created_at: "",
      updated_at: "",
    };
    setTradeStock(inst);
    setTradeSide(side);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Bookmark className="w-6 h-6 text-blue-500" />
              Watchlists
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Curate and track your favorite Indian equities in real-time
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            className="self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Watchlist
          </Button>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Watchlist Tabs */}
        {isLoadingWatchlists ? (
          <div className="py-6 text-center text-xs text-zinc-500">
            Loading watchlists...
          </div>
        ) : watchlists.length === 0 ? (
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-12 text-center space-y-4">
            <Bookmark className="w-12 h-12 text-zinc-600 mx-auto" />
            <h3 className="text-lg font-bold text-zinc-200">
              No Watchlists Created Yet
            </h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Create your first watchlist to monitor stock price movements and
              execute paper trades quickly.
            </p>
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Watchlist
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Tabs List */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-800">
              {watchlists.map((wl) => (
                <button
                  key={wl.id}
                  onClick={() => setSelectedWatchlist(wl)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedWatchlist?.id === wl.id
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "bg-[#111827] text-zinc-400 hover:text-zinc-200 border border-zinc-800 hover:bg-zinc-800/60"
                  }`}
                >
                  {wl.name}
                </button>
              ))}
            </div>

            {/* Stocks Table in Selected Watchlist */}
            <div className="bg-[#111827] border border-zinc-800/80 rounded-xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
                <span className="text-sm font-bold text-zinc-200">
                  {selectedWatchlist?.name} ({stocks.length} instruments)
                </span>
                <Link href="/markets">
                  <Button variant="outline" size="sm">
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Add Stocks
                  </Button>
                </Link>
              </div>

              {isLoadingStocks ? (
                <div className="py-16 text-center text-zinc-500 text-xs">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-500" />
                  Loading watchlist instruments...
                </div>
              ) : stocks.length === 0 ? (
                <div className="py-16 text-center text-zinc-500 text-xs space-y-3">
                  <p>This watchlist has no stocks yet.</p>
                  <Link href="/markets">
                    <Button variant="secondary" size="sm">
                      Browse Markets to Add Stocks
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-800 bg-zinc-900/50 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        <th className="py-3 px-4">Instrument</th>
                        <th className="py-3 px-4">Exchange</th>
                        <th className="py-3 px-4 text-right">Price</th>
                        <th className="py-3 px-4 text-right">Day Change</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/40">
                      {stocks.map((stock) => {
                        const key = `${stock.exchange}:${stock.symbol}`;
                        const isRefreshing = !!refreshingSymbols[key];

                        return (
                          <tr
                            key={stock.instrument_id}
                            className="hover:bg-zinc-800/30 transition-colors group"
                          >
                            <td className="py-3 px-4">
                              <Link
                                href={`/markets/${stock.exchange}/${stock.symbol}`}
                                className="flex items-center gap-1.5 group-hover:text-blue-400"
                              >
                                <div>
                                  <span className="font-bold text-zinc-100 block">
                                    {stock.symbol}
                                  </span>
                                  <span className="text-xs text-zinc-400 truncate max-w-xs block">
                                    {stock.company_name}
                                  </span>
                                </div>
                                <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-zinc-500 transition-opacity" />
                              </Link>
                            </td>

                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-zinc-800 text-zinc-300">
                                {stock.exchange}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-right font-semibold text-zinc-100">
                              {stock.last_price
                                ? formatCurrency(stock.last_price)
                                : "—"}
                            </td>

                            <td className="py-3 px-4 text-right font-medium">
                              {stock.change_percent ? (
                                <span className={getPnLColor(stock.change_percent)}>
                                  {formatPercent(stock.change_percent)}
                                </span>
                              ) : (
                                <span className="text-zinc-500">—</span>
                              )}
                            </td>

                            <td className="py-3 px-4 text-center">
                              <MarketStatusBadge status={stock.market_status} />
                            </td>

                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() =>
                                    handleRefreshQuote(stock.exchange, stock.symbol)
                                  }
                                  title="Refresh Quote"
                                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
                                >
                                  <RefreshCw
                                    className={`w-3.5 h-3.5 ${
                                      isRefreshing
                                        ? "animate-spin text-blue-400"
                                        : ""
                                    }`}
                                  />
                                </button>

                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => openTrade(stock, "BUY")}
                                >
                                  BUY
                                </Button>
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => openTrade(stock, "SELL")}
                                >
                                  SELL
                                </Button>

                                <button
                                  onClick={() =>
                                    handleRemoveStock(stock.instrument_id)
                                  }
                                  title="Remove from watchlist"
                                  className="p-1.5 rounded-lg hover:bg-rose-950/40 text-zinc-500 hover:text-rose-400 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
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
        )}
      </div>

      {/* Create Watchlist Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Watchlist"
        description="Organize your stocks into custom monitoring lists"
      >
        <form onSubmit={handleCreateWatchlist} className="space-y-4">
          <Input
            label="Watchlist Name"
            placeholder="e.g. High Growth Tech, Banking"
            value={newWatchlistName}
            onChange={(e) => setNewWatchlistName(e.target.value)}
            required
            autoFocus
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isCreating}>
              Create Watchlist
            </Button>
          </div>
        </form>
      </Modal>

      <TradeModal
        isOpen={!!tradeStock}
        onClose={() => setTradeStock(null)}
        instrument={tradeStock}
        initialSide={tradeSide}
      />
    </AppLayout>
  );
}
