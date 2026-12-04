import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { authApi } from "./auth.api";
import { setAccessToken } from "../../lib/axios";

import type { AuthUser, LoginRequest } from "../../types/auth.types";
import { useLocation } from "react-router-dom";
import { useQueryClient } from '@tanstack/react-query';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
}

interface RestoredSession {
  token: string;
  user: AuthUser;
}

// Shared promise prevents duplicate refresh-token rotation
// when React StrictMode mounts effects more than once.
let restoreSessionPromise: Promise<RestoredSession> | null = null;

function restoreSession(): Promise<RestoredSession> {
  if (!restoreSessionPromise) {
    restoreSessionPromise = (async () => {
      const token = await authApi.refresh();

      if (!token) {
        throw new Error("Unable to restore session");
      }

      setAccessToken(token);

      const user = await authApi.getProfile();

      return {
        token,
        user,
      };
    })().finally(() => {
      restoreSessionPromise = null;
    });
  }

  return restoreSessionPromise;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const queryClient = useQueryClient();
  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      // Don't restore a session on public authentication pages.
      if (location.pathname === "/login" || location.pathname === "/register") {
        setLoading(false);
        return;
      }

      try {
        const session = await restoreSession();

        if (active) {
          setAccessToken(session.token);
          setUser(session.user);
        }
      } catch {
        setAccessToken(null);

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initializeAuth();

    return () => {
      active = false;
    };
  }, [location.pathname]);

  const login = async (data: LoginRequest): Promise<void> => {
    try {
      const result = await authApi.login(data);

      if (!result.accessToken || !result.user) {
        throw new Error("Invalid login response");
      }

      queryClient.clear();

      setAccessToken(result.accessToken);
      setUser(result.user);
    } catch (error) {
      setAccessToken(null);
      setUser(null);
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      // Remove all cached queries and mutations
      queryClient.clear();

      // Clear authentication
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
