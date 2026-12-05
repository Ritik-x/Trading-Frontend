"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { User, AuthTokens } from "@/types";
import { AuthStorage } from "@/lib/auth-storage";
import { authService, LoginPayload, RegisterPayload } from "@/services/auth.service";
import { getErrorMessage } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthTokens>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const initAuth = useCallback(async () => {
    const token = AuthStorage.getAccessToken();
    const storedUser = AuthStorage.getUser();

    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    if (storedUser) {
      setUser(storedUser);
    }

    try {
      const res = await authService.getMe();
      if (res.data) {
        setUser(res.data);
        AuthStorage.setUser(res.data);
      }
    } catch (_err) {
      const refreshToken = AuthStorage.getRefreshToken();
      if (refreshToken) {
        try {
          const refreshed = await authService.refresh(refreshToken);
          AuthStorage.saveAuth(
            refreshed.access_token,
            refreshed.refresh_token,
            refreshed.user
          );
          setUser(refreshed.user);
        } catch {
          AuthStorage.clearAuth();
          setUser(null);
        }
      } else {
        AuthStorage.clearAuth();
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const login = async (payload: LoginPayload): Promise<AuthTokens> => {
    try {
      const res = await authService.login(payload);
      const authData = res.data;
      AuthStorage.saveAuth(
        authData.access_token,
        authData.refresh_token,
        authData.user
      );
      setUser(authData.user);
      return authData;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  const register = async (payload: RegisterPayload): Promise<User> => {
    try {
      const res = await authService.register(payload);
      return res.data;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  const logout = async (): Promise<void> => {
    const refreshToken = AuthStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch {
      // Ignore logout errors and proceed to clear local state
    } finally {
      AuthStorage.clearAuth();
      setUser(null);
    }
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const res = await authService.getMe();
      if (res.data) {
        setUser(res.data);
        AuthStorage.setUser(res.data);
      }
    } catch {
      // Ignore silent refresh error
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
