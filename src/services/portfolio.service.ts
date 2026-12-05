import { apiClient } from "@/lib/api";
import { ApiResponse, PortfolioSummary } from "@/types";

export const portfolioService = {
  async getSummary(): Promise<ApiResponse<PortfolioSummary>> {
    const res = await apiClient.get<ApiResponse<PortfolioSummary>>("/portfolio");
    return res.data;
  },
};
