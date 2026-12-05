"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, TrendingUp, X } from "lucide-react";
import { Instrument } from "@/types";
import { marketService } from "@/services/market.service";

interface StockSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StockSearchModal({ isOpen, onClose }: StockSearchModalProps) {
  const [query, setQuery] = useState("");
  const [stocks, setStocks] = useState<Instrument[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      marketService
        .getAllStocks()
        .then((res) => {
          if (res.data) setStocks(res.data);
        })
        .catch(() => {})
        .finally(() => setIsLoading(false));
    } else {
      setQuery("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = stocks.filter(
    (s) =>
      s.symbol.toLowerCase().includes(query.toLowerCase()) ||
      s.company_name.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (stock: Instrument) => {
    onClose();
    router.push(`/markets/${stock.exchange}/${stock.symbol}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-100">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-xl bg-[#111827] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-10">
        <div className="flex items-center px-4 py-3 border-b border-zinc-800">
          <Search className="w-5 h-5 text-zinc-400 mr-3" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stock symbol or company name (e.g. RELIANCE, TCS)..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="p-1 text-zinc-400 hover:text-zinc-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-zinc-800/40">
          {isLoading ? (
            <p className="text-center py-6 text-sm text-zinc-500">Loading stocks...</p>
          ) : filtered.length === 0 ? (
            <p className="text-center py-6 text-sm text-zinc-500">
              No matching stocks found.
            </p>
          ) : (
            filtered.map((stock) => (
              <button
                key={stock.id}
                onClick={() => handleSelect(stock)}
                className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-zinc-800/60 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-blue-400 group-hover:bg-blue-950/40 transition-colors">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-zinc-100 group-hover:text-blue-400 transition-colors">
                        {stock.symbol}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                        {stock.exchange}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 truncate max-w-xs">
                      {stock.company_name}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-zinc-500 group-hover:text-zinc-300">
                  View Stock →
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
