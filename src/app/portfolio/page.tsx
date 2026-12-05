"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { MarketStatusBadge } from "@/components/ui/Badge";
import { TradeModal } from "@/components/orders/TradeModal";
import { PortfolioSummary, PortfolioPosition, Instrument, OrderSide } from "@/types";
import { portfolioService } from "@/services/portfolio.service";
import {
  formatCurrency,
  getPnLColor,
  getPnLBg,
} from "@/lib/utils";
import {
  Briefcase,
  RefreshCw,
  TrendingUp,
  Wallet,
  PiggyBank,
  Layers,
  PieChart as PieIcon,
  ArrowUpRight,
  ShieldAlert,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const ALLOCATION_COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#8B5CF6",
  "#06B6D4",
  "#6366F1",
];

export default function PortfolioPage() {
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Trade modal state
  const [tradeStock, setTradeStock] = useState<Instrument | null>(null);
  const [tradeSide, setTradeSide] = useState<OrderSide>("BUY");

  const fetchPortfolio = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await portfolioService.getSummary();
      if (res.data) {
        setSummary(res.data);
      }
    } catch {
      setError("Failed to load portfolio holdings.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  const openTrade = (pos: PortfolioPosition, side: OrderSide) => {
    const inst: Instrument = {
      id: pos.instrument_id,
      symbol: pos.symbol,
      company_name: pos.company_name,
      exchange: pos.exchange,
      instrument_type: "EQUITY",
      is_active: true,
      created_at: "",
      updated_at: "",
    };
    setTradeStock(inst);
    setTradeSide(side);
  };

  // Prepare allocation chart data
  const positions = summary?.positions || [];
  const allocationData = positions.map((pos) => ({
    name: pos.symbol,
    value: parseFloat(pos.market_value) || 0,
  }));

  const cashVal = summary?.cash_balance ? parseFloat(summary.cash_balance) : 0;
  if (cashVal > 0) {
    allocationData.push({
      name: "Cash Balance",
      value: cashVal,
    });
  }

  const pnlVal = summary?.unrealized_pnl ? parseFloat(summary.unrealized_pnl) : 0;

  return (
    <AppLayout>
      <div className="space-y-6">
        {error && (
          <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs">
            {error}
          </div>
        )}
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-blue-500" />
              Paper Portfolio
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Real-time simulated valuations, equity holdings, and profit & loss
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchPortfolio}
            disabled={isLoading}
            className="self-start sm:self-auto"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh Valuation
          </Button>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Total Portfolio Value */}
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Total Value</span>
              <Layers className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-white">
              {formatCurrency(summary?.total_portfolio)}
            </div>
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Holdings + Cash Balance
            </span>
          </div>

          {/* Unrealized P&L */}
          <div
            className={`border rounded-2xl p-5 shadow-lg ${getPnLBg(
              summary?.unrealized_pnl
            )}`}
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Total P&L</span>
              <TrendingUp className="w-4 h-4" />
            </div>
            <div
              className={`text-2xl font-black ${getPnLColor(
                summary?.unrealized_pnl
              )}`}
            >
              {pnlVal > 0 ? "+" : ""}
              {formatCurrency(summary?.unrealized_pnl)}
            </div>
            <span className="text-[10px] opacity-75 mt-1 block">
              Unrealized profit/loss
            </span>
          </div>

          {/* Invested Value */}
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Invested Value</span>
              <PiggyBank className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-zinc-100">
              {formatCurrency(summary?.invested_value)}
            </div>
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Capital in active holdings
            </span>
          </div>

          {/* Current Holdings Value */}
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Current Holdings</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-zinc-100">
              {formatCurrency(summary?.current_value)}
            </div>
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Holdings at market rate
            </span>
          </div>

          {/* Cash Balance */}
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Cash Balance</span>
              <Wallet className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-black text-zinc-100">
              {formatCurrency(summary?.cash_balance)}
            </div>
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Available virtual purchasing power
            </span>
          </div>
        </div>

        {/* Portfolio Visual Allocation Breakdown */}
        {positions.length > 0 && (
          <div className="bg-[#111827] border border-zinc-800/80 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2 mb-4">
              <PieIcon className="w-4 h-4 text-blue-400" />
              Portfolio Asset Allocation
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allocationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {allocationData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={ALLOCATION_COLORS[index % ALLOCATION_COLORS.length]}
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
                  <Legend
                    wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Holdings Table */}
        <div className="bg-[#111827] border border-zinc-800/80 rounded-xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-200">
              Equity Holdings ({positions.length})
            </h2>
            <Link href="/markets">
              <Button variant="outline" size="sm">
                <ArrowUpRight className="w-3.5 h-3.5 mr-1" />
                Explore Markets
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="py-16 text-center text-zinc-500 text-xs">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-500" />
              Calculating portfolio valuations...
            </div>
          ) : positions.length === 0 ? (
            <div className="py-16 text-center text-zinc-500 text-xs space-y-3">
              <Briefcase className="w-8 h-8 text-zinc-600 mx-auto" />
              <p>You do not currently hold any equity positions.</p>
              <Link href="/markets">
                <Button variant="primary" size="sm">
                  Start Trading Equities
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/50 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-3 px-4">Instrument</th>
                    <th className="py-3 px-4 text-right">Quantity</th>
                    <th className="py-3 px-4 text-right">Avg. Buy Price</th>
                    <th className="py-3 px-4 text-right">Current Price</th>
                    <th className="py-3 px-4 text-right">Invested Value</th>
                    <th className="py-3 px-4 text-right">Market Value</th>
                    <th className="py-3 px-4 text-right">Unrealized P&L</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Trade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40">
                  {positions.map((pos) => {
                    const posPnl = parseFloat(pos.unrealized_pnl) || 0;

                    return (
                      <tr
                        key={pos.instrument_id}
                        className="hover:bg-zinc-800/30 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <Link
                            href={`/markets/${pos.exchange}/${pos.symbol}`}
                            className="font-bold text-zinc-100 hover:text-blue-400 transition-colors block"
                          >
                            {pos.symbol}
                            <span className="text-[10px] text-zinc-400 block font-normal truncate max-w-xs">
                              {pos.company_name} ({pos.exchange})
                            </span>
                          </Link>
                        </td>

                        <td className="py-3 px-4 text-right font-semibold text-zinc-200">
                          {pos.quantity}
                        </td>

                        <td className="py-3 px-4 text-right font-medium text-zinc-300">
                          {formatCurrency(pos.average_buy_price)}
                        </td>

                        <td className="py-3 px-4 text-right font-bold text-zinc-100">
                          {formatCurrency(pos.current_price)}
                        </td>

                        <td className="py-3 px-4 text-right font-medium text-zinc-300">
                          {formatCurrency(pos.invested_value)}
                        </td>

                        <td className="py-3 px-4 text-right font-bold text-zinc-100">
                          {formatCurrency(pos.market_value)}
                        </td>

                        <td className="py-3 px-4 text-right font-bold">
                          <span className={getPnLColor(pos.unrealized_pnl)}>
                            {posPnl > 0 ? "+" : ""}
                            {formatCurrency(pos.unrealized_pnl)}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <MarketStatusBadge status={pos.market_status} />
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => openTrade(pos, "BUY")}
                            >
                              BUY
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => openTrade(pos, "SELL")}
                            >
                              SELL
                            </Button>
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

        {/* Paper Trading Disclaimer */}
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-zinc-400 leading-relaxed">
            All positions and calculations reflect simulated paper trading based on
            real backend valuations. No real money or exchange clearing is involved.
          </p>
        </div>
      </div>

      <TradeModal
        isOpen={!!tradeStock}
        onClose={() => setTradeStock(null)}
        instrument={tradeStock}
        initialSide={tradeSide}
        onOrderSuccess={() => {
          fetchPortfolio();
        }}
      />
    </AppLayout>
  );
}
