import { apiClient } from "@/lib/api";
import { ApiResponse, AuthTokens, User } from "@/types";

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<ApiResponse<User>> {
    const res = await apiClient.post<ApiResponse<User>>("/auth/register", payload);
    return res.data;
  },

  async login(payload: LoginPayload): Promise<ApiResponse<AuthTokens>> {
    const res = await apiClient.post<ApiResponse<AuthTokens>>("/auth/login", payload);
    return res.data;
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const res = await apiClient.post<AuthTokens>("/auth/refresh", {
      refresh_token: refreshToken,
    });
    return res.data;
  },

  async logout(refreshToken: string): Promise<{ message: string }> {
    const res = await apiClient.post<{ message: string }>("/auth/logout", {
      refresh_token: refreshToken,
    });
    return res.data;
  },

  async getMe(): Promise<ApiResponse<User>> {
    const res = await apiClient.get<ApiResponse<User>>("/users/me");
    return res.data;
  },
};
