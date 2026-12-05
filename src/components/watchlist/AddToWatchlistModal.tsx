"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Instrument, Watchlist } from "@/types";
import { watchlistService } from "@/services/watchlist.service";
import { Bookmark, Plus, CheckCircle2, AlertCircle } from "lucide-react";

interface AddToWatchlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  instrument: Instrument | null;
}

export function AddToWatchlistModal({
  isOpen,
  onClose,
  instrument,
}: AddToWatchlistModalProps) {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newWatchlistName, setNewWatchlistName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [selectedWatchlistId, setSelectedWatchlistId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStatusMessage(null);
      setIsLoading(true);
      watchlistService
        .getAll()
        .then((res) => {
          if (res.data) {
            setWatchlists(res.data);
            if (res.data.length > 0) {
              setSelectedWatchlistId(res.data[0].id);
            }
          }
        })
        .catch(() => {
          setStatusMessage({
            type: "error",
            text: "Failed to load watchlists.",
          });
        })
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  const handleCreateWatchlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWatchlistName.trim()) return;

    setIsCreating(true);
    setStatusMessage(null);
    try {
      const res = await watchlistService.create(newWatchlistName.trim());
      const created = res.data;
      setWatchlists((prev) => [created, ...prev]);
      setSelectedWatchlistId(created.id);
      setNewWatchlistName("");
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to create watchlist.",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleAddStock = async () => {
    if (!instrument || !selectedWatchlistId) return;

    setIsAdding(true);
    setStatusMessage(null);
    try {
      await watchlistService.addStock(selectedWatchlistId, instrument.id);
      setStatusMessage({
        type: "success",
        text: `${instrument.symbol} added to watchlist successfully!`,
      });
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to add to watchlist.",
      });
    } finally {
      setIsAdding(false);
    }
  };

  if (!isOpen || !instrument) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add to Watchlist"
      description={`Add ${instrument.symbol} (${instrument.company_name}) to your watchlist`}
      maxWidth="md"
    >
      <div className="space-y-4">
        {statusMessage && (
          <div
            className={`flex items-start gap-2.5 p-3 rounded-lg text-xs border ${
              statusMessage.type === "success"
                ? "bg-emerald-950/40 border-emerald-800/50 text-emerald-300"
                : "bg-rose-950/40 border-rose-800/50 text-rose-300"
            }`}
          >
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Existing Watchlists */}
        {isLoading ? (
          <p className="text-center py-4 text-xs text-zinc-500">Loading watchlists...</p>
        ) : watchlists.length > 0 ? (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Select Watchlist
            </label>
            <div className="max-h-40 overflow-y-auto space-y-1.5 p-1">
              {watchlists.map((wl) => (
                <button
                  key={wl.id}
                  type="button"
                  onClick={() => setSelectedWatchlistId(wl.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium border text-left transition-all cursor-pointer ${
                    selectedWatchlistId === wl.id
                      ? "bg-blue-600/15 border-blue-500/50 text-blue-400"
                      : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{wl.name}</span>
                  </div>
                  {selectedWatchlistId === wl.id && (
                    <span className="text-[10px] uppercase font-bold text-blue-400">
                      Selected
                    </span>
                  )}
                </button>
              ))}
            </div>

            <Button
              variant="primary"
              className="w-full mt-3"
              onClick={handleAddStock}
              isLoading={isAdding}
              disabled={!selectedWatchlistId}
            >
              Add to Selected Watchlist
            </Button>
          </div>
        ) : (
          <p className="text-xs text-zinc-400">
            You don&apos;t have any watchlists yet. Create one below to add{" "}
            {instrument.symbol}.
          </p>
        )}

        {/* Create New Watchlist Form */}
        <div className="pt-4 border-t border-zinc-800">
          <form onSubmit={handleCreateWatchlist} className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Or Create a New Watchlist
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. Bluechip Equities"
                value={newWatchlistName}
                onChange={(e) => setNewWatchlistName(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="secondary"
                isLoading={isCreating}
                className="shrink-0"
              >
                <Plus className="w-4 h-4 mr-1" />
                Create
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
}
