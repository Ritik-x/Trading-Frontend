"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Order, OrderStatus, Instrument } from "@/types";
import { orderService } from "@/services/order.service";
import { marketService } from "@/services/market.service";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  History,
  RefreshCw,
  Filter,
  AlertTriangle,
  Play,
  Ban,
} from "lucide-react";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [instruments, setInstruments] = useState<Record<string, Instrument>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sideFilter, setSideFilter] = useState<string>("ALL");

  // Selected Order for detail modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Action in-flight
  const [actionInProgressId, setActionInProgressId] = useState<string | null>(null);

  const fetchOrdersAndInstruments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [ordersRes, instRes] = await Promise.allSettled([
        orderService.getOrderHistory(),
        marketService.getAllStocks(),
      ]);

      if (ordersRes.status === "fulfilled" && ordersRes.value.data) {
        setOrders(ordersRes.value.data);
      }

      if (instRes.status === "fulfilled" && instRes.value.data) {
        const map: Record<string, Instrument> = {};
        instRes.value.data.forEach((inst) => {
          map[inst.id] = inst;
        });
        setInstruments(map);
      }
    } catch {
      setError("Failed to load order history.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrdersAndInstruments();
  }, [fetchOrdersAndInstruments]);

  const handleExecuteOrder = async (orderId: string) => {
    setActionInProgressId(orderId);
    setError(null);
    try {
      const res = await orderService.executeOrder(orderId);
      const updated = res.data;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? updated : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(updated);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to execute order."
      );
    } finally {
      setActionInProgressId(null);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setActionInProgressId(orderId);
    setError(null);
    try {
      const res = await orderService.cancelOrder(orderId);
      const updated = res.data;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? updated : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(updated);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to cancel order."
      );
    } finally {
      setActionInProgressId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === "ALL" || order.status === statusFilter;
    const matchesSide = sideFilter === "ALL" || order.side === sideFilter;
    return matchesStatus && matchesSide;
  });

  const getStatusBadgeVariant = (status: OrderStatus) => {
    switch (status) {
      case "EXECUTED":
        return "executed";
      case "PENDING":
        return "pending";
      case "CANCELLED":
        return "cancelled";
      case "REJECTED":
        return "rejected";
      default:
        return "neutral";
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <History className="w-6 h-6 text-blue-500" />
              Paper Order History
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Audit trail of all simulated orders placed and executed on TradeX
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchOrdersAndInstruments}
            disabled={isLoading}
            className="self-start sm:self-auto"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh Orders
          </Button>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 bg-[#111827] border border-zinc-800/80 p-3.5 rounded-xl">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-zinc-500" />
            <span className="text-xs font-semibold text-zinc-400">Status:</span>
            {(["ALL", "EXECUTED", "PENDING", "CANCELLED", "REJECTED"] as const).map(
              (st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    statusFilter === st
                      ? "bg-blue-600/20 text-blue-400 border border-blue-500/50"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          <div className="h-4 w-px bg-zinc-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-400">Side:</span>
            {(["ALL", "BUY", "SELL"] as const).map((side) => (
              <button
                key={side}
                onClick={() => setSideFilter(side)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  sideFilter === side
                    ? "bg-blue-600/20 text-blue-400 border border-blue-500/50"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
                }`}
              >
                {side}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-[#111827] border border-zinc-800/80 rounded-xl overflow-hidden shadow-xl">
          {isLoading ? (
            <div className="py-16 text-center text-zinc-500 text-xs">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-500" />
              Loading order history...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-16 text-center text-zinc-500 text-xs space-y-3">
              <History className="w-8 h-8 text-zinc-600 mx-auto" />
              <p>No orders found matching your filters.</p>
              <Link href="/markets">
                <Button variant="secondary" size="sm">
                  Go to Markets to Place an Order
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/50 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Side</th>
                    <th className="py-3 px-4 text-right">Quantity</th>
                    <th className="py-3 px-4 text-right">Order Price</th>
                    <th className="py-3 px-4 text-right">Execution Price</th>
                    <th className="py-3 px-4 text-right">Total Amount</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40">
                  {filteredOrders.map((order) => {
                    const inst = instruments[order.instrument_id];
                    const isBusy = actionInProgressId === order.id;

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-zinc-800/30 transition-colors"
                      >
                        <td className="py-3 px-4 text-xs text-zinc-400 whitespace-nowrap">
                          {formatDate(order.created_at)}
                        </td>

                        <td className="py-3 px-4">
                          {inst ? (
                            <Link
                              href={`/markets/${inst.exchange}/${inst.symbol}`}
                              className="font-bold text-zinc-100 hover:text-blue-400 transition-colors"
                            >
                              {inst.symbol}
                              <span className="text-[10px] text-zinc-500 ml-1.5 font-normal">
                                {inst.exchange}
                              </span>
                            </Link>
                          ) : (
                            <span className="font-mono text-xs text-zinc-400">
                              {order.instrument_id.slice(0, 8)}...
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-bold ${
                              order.side === "BUY"
                                ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800/40"
                                : "bg-rose-950/40 text-rose-400 border border-rose-800/40"
                            }`}
                          >
                            {order.side}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right font-semibold text-zinc-200">
                          {order.quantity}
                        </td>

                        <td className="py-3 px-4 text-right font-medium text-zinc-300">
                          {formatCurrency(order.price_at_order)}
                        </td>

                        <td className="py-3 px-4 text-right font-medium text-zinc-200">
                          {order.execution_price
                            ? formatCurrency(order.execution_price)
                            : "—"}
                        </td>

                        <td className="py-3 px-4 text-right font-bold text-zinc-100">
                          {order.total_amount
                            ? formatCurrency(order.total_amount)
                            : "—"}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <Badge variant={getStatusBadgeVariant(order.status)}>
                            {order.status}
                          </Badge>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {order.status === "PENDING" && (
                              <>
                                <button
                                  onClick={() => handleExecuteOrder(order.id)}
                                  disabled={isBusy}
                                  title="Execute Order"
                                  className="p-1.5 rounded-lg bg-emerald-950/30 hover:bg-emerald-900/50 text-emerald-400 border border-emerald-800/40 transition-colors disabled:opacity-50"
                                >
                                  <Play className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleCancelOrder(order.id)}
                                  disabled={isBusy}
                                  title="Cancel Order"
                                  className="p-1.5 rounded-lg bg-rose-950/30 hover:bg-rose-900/50 text-rose-400 border border-rose-800/40 transition-colors disabled:opacity-50"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="text-xs text-blue-400 hover:text-blue-300 font-medium px-2 py-1 rounded hover:bg-blue-950/30 transition-colors"
                            >
                              Details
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

      {/* Order Details Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title="Order Details"
        description="Simulated Paper Order Record"
      >
        {selectedOrder && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-zinc-900 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="text-zinc-500">Order ID:</span>
                <span className="font-mono text-zinc-300">{selectedOrder.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Status:</span>
                <Badge variant={getStatusBadgeVariant(selectedOrder.status)}>
                  {selectedOrder.status}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Side:</span>
                <span className="font-bold text-zinc-200">
                  {selectedOrder.side}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Order Type:</span>
                <span className="text-zinc-300">{selectedOrder.order_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Quantity:</span>
                <span className="font-semibold text-zinc-200">
                  {selectedOrder.quantity}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Price at Order:</span>
                <span className="text-zinc-300">
                  {formatCurrency(selectedOrder.price_at_order)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Execution Price:</span>
                <span className="text-zinc-200 font-semibold">
                  {selectedOrder.execution_price
                    ? formatCurrency(selectedOrder.execution_price)
                    : "Not executed"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Total Amount:</span>
                <span className="text-zinc-100 font-bold">
                  {selectedOrder.total_amount
                    ? formatCurrency(selectedOrder.total_amount)
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Created At:</span>
                <span className="text-zinc-400">
                  {formatDate(selectedOrder.created_at)}
                </span>
              </div>
              {selectedOrder.executed_at && (
                <div className="flex justify-between">
                  <span className="text-zinc-500">Executed At:</span>
                  <span className="text-zinc-400">
                    {formatDate(selectedOrder.executed_at)}
                  </span>
                </div>
              )}
              {selectedOrder.rejection_reason && (
                <div className="flex justify-between text-rose-400">
                  <span>Rejection Reason:</span>
                  <span>{selectedOrder.rejection_reason}</span>
                </div>
              )}
              {selectedOrder.idempotency_key && (
                <div className="flex justify-between">
                  <span className="text-zinc-500">Idempotency Key:</span>
                  <span className="font-mono text-zinc-500 truncate max-w-[200px]">
                    {selectedOrder.idempotency_key}
                  </span>
                </div>
              )}
            </div>

            {selectedOrder.status === "PENDING" && (
              <div className="flex gap-2 pt-2">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => handleExecuteOrder(selectedOrder.id)}
                  isLoading={actionInProgressId === selectedOrder.id}
                >
                  <Play className="w-3.5 h-3.5 mr-1" />
                  Execute Now
                </Button>
                <Button
                  variant="danger"
                  className="flex-1"
                  onClick={() => handleCancelOrder(selectedOrder.id)}
                  isLoading={actionInProgressId === selectedOrder.id}
                >
                  <Ban className="w-3.5 h-3.5 mr-1" />
                  Cancel Order
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
