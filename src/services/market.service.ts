import { apiClient } from "@/lib/api";
import { ApiResponse, Instrument, Quote } from "@/types";

export const marketService = {
  async getAllStocks(): Promise<ApiResponse<Instrument[]>> {
    const res = await apiClient.get<ApiResponse<Instrument[]>>("/stocks");
    return res.data;
  },

  async getStockBySymbol(
    exchange: string,
    symbol: string
  ): Promise<ApiResponse<Instrument>> {
    const res = await apiClient.get<ApiResponse<Instrument>>(
      `/stocks/${encodeURIComponent(exchange)}/${encodeURIComponent(symbol)}`
    );
    return res.data;
  },

  async getQuote(
    exchange: string,
    symbol: string
  ): Promise<ApiResponse<Quote>> {
    const res = await apiClient.get<ApiResponse<Quote>>(
      `/stocks/${encodeURIComponent(exchange)}/${encodeURIComponent(symbol)}/quote`
    );
    return res.data;
  },

  async refreshQuote(
    exchange: string,
    symbol: string
  ): Promise<ApiResponse<Quote>> {
    const res = await apiClient.post<ApiResponse<Quote>>(
      `/stocks/${encodeURIComponent(exchange)}/${encodeURIComponent(symbol)}/refresh`
    );
    return res.data;
  },
};
