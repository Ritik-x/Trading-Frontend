import { apiClient } from "@/lib/api";
import {
  ApiResponse,
  Order,
  PaperAccount,
  PaperPosition,
  PlaceOrderPayload,
} from "@/types";

export const orderService = {
  async placeOrder(
    payload: PlaceOrderPayload,
    idempotencyKey: string
  ): Promise<ApiResponse<Order>> {
    const res = await apiClient.post<ApiResponse<Order>>("/orders", payload, {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    });
    return res.data;
  },

  async executeOrder(orderId: string): Promise<ApiResponse<Order>> {
    const res = await apiClient.post<ApiResponse<Order>>(`/orders/${orderId}/execute`);
    return res.data;
  },

  async cancelOrder(orderId: string): Promise<ApiResponse<Order>> {
    const res = await apiClient.post<ApiResponse<Order>>(`/orders/${orderId}/cancel`);
    return res.data;
  },

  async getOrderHistory(): Promise<ApiResponse<Order[]>> {
    const res = await apiClient.get<ApiResponse<Order[]>>("/orders");
    return res.data;
  },

  async getPaperAccount(): Promise<ApiResponse<PaperAccount>> {
    const res = await apiClient.get<ApiResponse<PaperAccount>>("/paper-trading/account");
    return res.data;
  },

  async getPaperPortfolio(): Promise<ApiResponse<PaperPosition[]>> {
    const res = await apiClient.get<ApiResponse<PaperPosition[]>>("/paper-trading/portfolio");
    return res.data;
  },
};
