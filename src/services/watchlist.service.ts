import { apiClient } from "@/lib/api";
import { ApiResponse, Watchlist, WatchlistStock } from "@/types";

export const watchlistService = {
  async getAll(): Promise<ApiResponse<Watchlist[]>> {
    const res = await apiClient.get<ApiResponse<Watchlist[]>>("/watchlists");
    return res.data;
  },

  async create(name: string): Promise<ApiResponse<Watchlist>> {
    const res = await apiClient.post<ApiResponse<Watchlist>>("/watchlists", { name });
    return res.data;
  },

  async getStocks(watchlistId: string): Promise<ApiResponse<WatchlistStock[]>> {
    const res = await apiClient.get<ApiResponse<WatchlistStock[]>>(
      `/watchlists/${watchlistId}/stocks`
    );
    return res.data;
  },

  async addStock(
    watchlistId: string,
    instrumentId: string
  ): Promise<{ message: string }> {
    const res = await apiClient.post<{ message: string }>(
      `/watchlists/${watchlistId}/stocks`,
      { instrument_id: instrumentId }
    );
    return res.data;
  },

  async removeStock(
    watchlistId: string,
    instrumentId: string
  ): Promise<{ message: string }> {
    const res = await apiClient.delete<{ message: string }>(
      `/watchlists/${watchlistId}/stocks/${instrumentId}`
    );
    return res.data;
  },
};
