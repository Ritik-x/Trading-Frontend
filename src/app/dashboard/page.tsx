"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { TradeModal } from "@/components/orders/TradeModal";
import {
  PortfolioSummary,
  Instrument,
  Order,
  OrderSide,
  Quote,
} from "@/types";
import { portfolioService } from "@/services/portfolio.service";
import { marketService } from "@/services/market.service";
import { orderService } from "@/services/order.service";
import {
  formatCurrency,
  formatPercent,
  formatDate,
  getPnLColor,
  getPnLBg,
} from "@/lib/utils";
import {
  TrendingUp,
  Wallet,
  Briefcase,
  History,
  RefreshCw,
  Bookmark,
  Layers,
  ChevronRight,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const ALLOCATION_COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#8B5CF6",
  "#06B6D4",
];

export default function DashboardPage() {
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [topStocks, setTopStocks] = useState<Instrument[]>([]);
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Quick trade modal
  const [tradeModalStock, setTradeModalStock] = useState<Instrument | null>(null);
  const [tradeModalSide, setTradeModalSide] = useState<OrderSide>("BUY");

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [portfolioRes, stocksRes, ordersRes] = await Promise.allSettled([
        portfolioService.getSummary(),
        marketService.getAllStocks(),
        orderService.getOrderHistory(),
      ]);

      if (portfolioRes.status === "fulfilled" && portfolioRes.value.data) {
        setPortfolio(portfolioRes.value.data);
      }

      if (stocksRes.status === "fulfilled" && stocksRes.value.data) {
        const stocks = stocksRes.value.data.slice(0, 5);
        setTopStocks(stocks);

        // Fetch quotes for top stocks
        stocks.forEach((s) => {
          marketService
            .getQuote(s.exchange, s.symbol)
            .then((qRes) => {
              if (qRes.data) {
                setQuotes((prev) => ({
                  ...prev,
                  [`${s.exchange}:${s.symbol}`]: qRes.data,
                }));
              }
            })
            .catch(() => {});
        });
      }

      if (ordersRes.status === "fulfilled" && ordersRes.value.data) {
        setRecentOrders(ordersRes.value.data.slice(0, 5));
      }
    } catch {
      // Graceful error handling
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const openTrade = (stock: Instrument, side: OrderSide) => {
    setTradeModalStock(stock);
    setTradeModalSide(side);
  };

  // Prepare allocation chart data
  const positions = portfolio?.positions || [];
  const allocationData = positions.map((p) => ({
    name: p.symbol,
    value: parseFloat(p.market_value) || 0,
  }));
  const cashVal = portfolio?.cash_balance ? parseFloat(portfolio.cash_balance) : 0;
  if (cashVal > 0) {
    allocationData.push({
      name: "Cash",
      value: cashVal,
    });
  }

  const pnlVal = portfolio?.unrealized_pnl ? parseFloat(portfolio.unrealized_pnl) : 0;

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Trading Dashboard
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Live overview of your paper capital, active equities, and order flow
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={loadDashboardData}
            disabled={isLoading}
            className="self-start sm:self-auto"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh Data
          </Button>
        </div>

        {/* Financial Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Value */}
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Total Portfolio</span>
              <Layers className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-white">
              {formatCurrency(portfolio?.total_portfolio)}
            </div>
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Simulated Net Worth
            </span>
          </div>

          {/* Unrealized P&L */}
          <div
            className={`border rounded-2xl p-5 shadow-lg ${getPnLBg(
              portfolio?.unrealized_pnl
            )}`}
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Unrealized P&L</span>
              <TrendingUp className="w-4 h-4" />
            </div>
            <div
              className={`text-2xl font-black ${getPnLColor(
                portfolio?.unrealized_pnl
              )}`}
            >
              {pnlVal > 0 ? "+" : ""}
              {formatCurrency(portfolio?.unrealized_pnl)}
            </div>
            <span className="text-[10px] opacity-75 mt-1 block">
              Paper return on active holdings
            </span>
          </div>

          {/* Holdings Value */}
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Holdings Value</span>
              <Briefcase className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-zinc-100">
              {formatCurrency(portfolio?.current_value)}
            </div>
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Invested: {formatCurrency(portfolio?.invested_value)}
            </span>
          </div>

          {/* Virtual Cash */}
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Available Cash</span>
              <Wallet className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-black text-zinc-100">
              {formatCurrency(portfolio?.cash_balance)}
            </div>
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Ready for paper orders
            </span>
          </div>
        </div>

        {/* Two Column Grid: Market Overview & Portfolio Allocation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Market Overview (2 cols) */}
          <div className="lg:col-span-2 bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800/80">
              <div>
                <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  Live Market Overview
                </h2>
                <p className="text-[11px] text-zinc-400">
                  Popular Indian equities on NSE
                </p>
              </div>
              <Link href="/markets">
                <Button variant="outline" size="sm">
                  View All Markets
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>

            <div className="divide-y divide-zinc-800/50">
              {topStocks.map((stock) => {
                const quoteKey = `${stock.exchange}:${stock.symbol}`;
                const quote = quotes[quoteKey];

                return (
                  <div
                    key={stock.id}
                    className="py-3 flex items-center justify-between hover:bg-zinc-800/20 px-2 rounded-lg transition-colors"
                  >
                    <div>
                      <Link
                        href={`/markets/${stock.exchange}/${stock.symbol}`}
                        className="font-bold text-zinc-100 hover:text-blue-400 transition-colors flex items-center gap-1.5"
                      >
                        {stock.symbol}
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400">
                          {stock.exchange}
                        </span>
                      </Link>
                      <p className="text-xs text-zinc-400 truncate max-w-xs">
                        {stock.company_name}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="font-bold text-zinc-100 block">
                          {quote?.last_price
                            ? formatCurrency(quote.last_price)
                            : "—"}
                        </span>
                        {quote?.change_percent && (
                          <span
                            className={`text-xs font-semibold ${getPnLColor(
                              quote.change_percent
                            )}`}
                          >
                            {formatPercent(quote.change_percent)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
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
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Allocation or Quick Watchlist (1 col) */}
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800/80">
                <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-indigo-400" />
                  Asset Allocation
                </h2>
                <Link
                  href="/portfolio"
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  Holdings →
                </Link>
              </div>

              {allocationData.length > 0 ? (
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={allocationData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {allocationData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              ALLOCATION_COLORS[
                                index % ALLOCATION_COLORS.length
                              ]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: any) => formatCurrency(Number(val ?? 0))}
                        contentStyle={{
                          backgroundColor: "#1F2937",
                          borderColor: "#374151",
                          borderRadius: "0.5rem",
                          fontSize: "0.75rem",
                          color: "#F9FAFB",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-zinc-500">
                  No active holdings to display.
                </div>
              )}
            </div>

            <div className="p-3 bg-zinc-900/80 rounded-xl border border-zinc-800/60 mt-4">
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider block font-semibold">
                Holdings Count
              </span>
              <span className="text-lg font-bold text-zinc-200">
                {positions.length} Positions
              </span>
            </div>
          </div>
        </div>

        {/* Recent Orders Section */}
        <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800/80">
            <div>
              <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-400" />
                Recent Orders
              </h2>
              <p className="text-[11px] text-zinc-400">
                Your latest simulated order executions
              </p>
            </div>
            <Link href="/orders">
              <Button variant="outline" size="sm">
                View All Orders
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-500">
              No recent orders placed.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400 uppercase tracking-wider">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Side</th>
                    <th className="py-2.5 px-3 text-right">Quantity</th>
                    <th className="py-2.5 px-3 text-right">Price</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40">
                  {recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-zinc-800/20">
                      <td className="py-2.5 px-3 text-zinc-400">
                        {formatDate(ord.created_at)}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-1.5 py-0.5 rounded font-bold ${
                            ord.side === "BUY"
                              ? "text-emerald-400 bg-emerald-950/40"
                              : "text-rose-400 bg-rose-950/40"
                          }`}
                        >
                          {ord.side}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-zinc-200">
                        {ord.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-right text-zinc-300">
                        {formatCurrency(ord.execution_price || ord.price_at_order)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-zinc-100">
                        {formatCurrency(ord.total_amount)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-300">
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))}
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
        onOrderSuccess={() => {
          loadDashboardData();
        }}
      />
    </AppLayout>
  );
}
