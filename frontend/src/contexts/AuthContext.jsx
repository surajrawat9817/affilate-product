import { createContext, useEffect, useMemo, useState } from "react";

import { authService } from "../services/authService.js";

const TOKEN_KEY = "affiliate-admin-token";
const ADMIN_KEY = "affiliate-admin-profile";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [admin, setAdmin] = useState(() => {
    const savedValue = localStorage.getItem(ADMIN_KEY);
    return savedValue ? JSON.parse(savedValue) : null;
  });
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    let ignore = false;

    const syncSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await authService.getCurrentAdmin();

        if (!ignore) {
          setAdmin(data);
          localStorage.setItem(ADMIN_KEY, JSON.stringify(data));
        }
      } catch (_error) {
        if (!ignore) {
          setToken(null);
          setAdmin(null);
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(ADMIN_KEY);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    syncSession();

    return () => {
      ignore = true;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      admin,
      loading,
      isAuthenticated: Boolean(token),
      async login(credentials) {
        const { data } = await authService.login(credentials);
        setToken(data.token);
        setAdmin(data.admin);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(ADMIN_KEY, JSON.stringify(data.admin));
      },
      logout() {
        setToken(null);
        setAdmin(null);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(ADMIN_KEY);
      },
    }),
    [admin, loading, token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

