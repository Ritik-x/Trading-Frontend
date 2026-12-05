"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MarketStatusBadge } from "@/components/ui/Badge";
import { Instrument, OrderSide, Quote, Order } from "@/types";
import { marketService } from "@/services/market.service";
import { orderService } from "@/services/order.service";
import {
  formatCurrency,
  generateIdempotencyKey,
  getPnLColor,
  formatPercent,
} from "@/lib/utils";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Info,
} from "lucide-react";

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  instrument: Instrument | null;
  initialSide?: OrderSide;
  onOrderSuccess?: (order: Order) => void;
}

export function TradeModal({
  isOpen,
  onClose,
  instrument,
  initialSide = "BUY",
  onOrderSuccess,
}: TradeModalProps) {
  const [side, setSide] = useState<OrderSide>(initialSide);
  const [quantity, setQuantity] = useState<string>("1");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isRefreshingQuote, setIsRefreshingQuote] = useState(false);

  // Order submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [executedOrder, setExecutedOrder] = useState<Order | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      setSide(initialSide);
      setQuantity("1");
      setError(null);
      setExecutedOrder(null);
      setIdempotencyKey(generateIdempotencyKey());

      if (instrument) {
        setIsLoadingQuote(true);
        marketService
          .getQuote(instrument.exchange, instrument.symbol)
          .then((res) => {
            if (res.data) setQuote(res.data);
          })
          .catch(() => {
            setQuote(null);
          })
          .finally(() => setIsLoadingQuote(false));
      }
    }
  }, [isOpen, instrument, initialSide]);

  const handleRefreshQuote = async () => {
    if (!instrument) return;
    setIsRefreshingQuote(true);
    setError(null);
    try {
      const res = await marketService.refreshQuote(
        instrument.exchange,
        instrument.symbol
      );
      if (res.data) setQuote(res.data);
    } catch {
      setError("Could not refresh live quote from market.");
    } finally {
      setIsRefreshingQuote(false);
    }
  };

  const qty = parseInt(quantity, 10) || 0;
  const currentPrice = quote?.last_price ? parseFloat(quote.last_price) : 0;
  const estimatedTotal = qty * currentPrice;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instrument) return;
    setError(null);

    if (qty <= 0) {
      setError("Quantity must be at least 1.");
      return;
    }

    if (!quote?.last_price) {
      setError("Market price is currently unavailable for this stock.");
      return;
    }

    if (quote.market_status !== "LIVE") {
      setError(
        "Backend requires a LIVE market quote for order execution. Please click 'Refresh Quote' to fetch the latest market rate."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      // Step 1: Place the order with unique idempotency key
      const placeRes = await orderService.placeOrder(
        {
          instrument_id: instrument.id,
          side,
          quantity: qty,
        },
        idempotencyKey
      );

      const placedOrder = placeRes.data;

      // Step 2: Execute the order using the returned ID
      const execRes = await orderService.executeOrder(placedOrder.id);
      const finalizedOrder = execRes.data;

      setExecutedOrder(finalizedOrder);
      if (onOrderSuccess) {
        onOrderSuccess(finalizedOrder);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to place or execute order."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !instrument) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${side} ${instrument.symbol}`}
      description="Simulated Paper Trading Order"
      maxWidth="md"
    >
      {executedOrder ? (
        <div className="py-4 space-y-4">
          <div className="flex flex-col items-center justify-center text-center p-6 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-2" />
            <h4 className="text-base font-bold text-zinc-100">
              Order Executed Successfully!
            </h4>
            <p className="text-xs text-zinc-400 mt-1">
              {executedOrder.side} {executedOrder.quantity} shares of{" "}
              {instrument.symbol} @{" "}
              {formatCurrency(executedOrder.execution_price || executedOrder.price_at_order)}
            </p>
          </div>

          <div className="space-y-2 p-3 bg-zinc-900/80 rounded-lg text-xs">
            <div className="flex justify-between text-zinc-400">
              <span>Order ID:</span>
              <span className="font-mono text-zinc-300 truncate max-w-[200px]">
                {executedOrder.id}
              </span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Status:</span>
              <span className="font-semibold text-emerald-400 uppercase">
                {executedOrder.status}
              </span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Total Amount:</span>
              <span className="font-bold text-zinc-100">
                {formatCurrency(executedOrder.total_amount)}
              </span>
            </div>
          </div>

          <Button variant="primary" className="w-full" onClick={onClose}>
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmitOrder} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Side Switcher (BUY / SELL) */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900 rounded-lg border border-zinc-800">
            <button
              type="button"
              onClick={() => setSide("BUY")}
              className={`py-2 text-xs font-bold rounded-md transition-all cursor-pointer ${
                side === "BUY"
                  ? "bg-blue-600 text-white shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              BUY
            </button>
            <button
              type="button"
              onClick={() => setSide("SELL")}
              className={`py-2 text-xs font-bold rounded-md transition-all cursor-pointer ${
                side === "SELL"
                  ? "bg-rose-600 text-white shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              SELL
            </button>
          </div>

          {/* Current Market Price Banner */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/80 border border-zinc-800">
            <div>
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-semibold">
                Market Price
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-lg font-bold text-zinc-100">
                  {isLoadingQuote
                    ? "Loading..."
                    : formatCurrency(quote?.last_price)}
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
            </div>

            <div className="flex items-center gap-2">
              <MarketStatusBadge status={quote?.market_status} />
              <button
                type="button"
                onClick={handleRefreshQuote}
                disabled={isRefreshingQuote}
                title="Refresh market quote"
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isRefreshingQuote ? "animate-spin text-blue-400" : ""
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Quantity Input */}
          <div>
            <Input
              label="Quantity (Shares)"
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="1"
            />
          </div>

          {/* Order Summary */}
          <div className="space-y-1.5 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs">
            <div className="flex justify-between text-zinc-400">
              <span>Order Type:</span>
              <span className="font-semibold text-zinc-200">MARKET</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Estimated Value:</span>
              <span className="font-bold text-zinc-100">
                {formatCurrency(estimatedTotal)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-zinc-400 bg-blue-950/20 border border-blue-900/30 p-2.5 rounded-lg">
            <Info className="w-4 h-4 text-blue-400 shrink-0" />
            <span>
              Orders are simulated using paper funds. Market orders execute at the
              latest recorded market quote.
            </span>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant={side === "BUY" ? "primary" : "danger"}
              className="w-full"
              isLoading={isSubmitting}
            >
              {isSubmitting
                ? "Placing & Executing Order..."
                : `Place Paper ${side} Order`}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
