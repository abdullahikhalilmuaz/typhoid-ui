import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api from "../api/client";

const TOKEN_KEY = "typhoid_token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const persistAuth = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/api/auth/me");
      setUser(data.user);
    } catch {
      clearAuth();
    }
  }, [clearAuth]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get("/api/auth/me");
        if (!cancelled) setUser(data.user);
      } catch {
        if (!cancelled) clearAuth();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handler = () => clearAuth();
    window.addEventListener("typhoid:unauthorized", handler);
    return () => window.removeEventListener("typhoid:unauthorized", handler);
  }, [clearAuth]);

  const login = useCallback(
    async (email, password) => {
      const { data } = await api.post("/api/auth/login", { email, password });
      persistAuth(data.token, data.user);
      return data.user;
    },
    [persistAuth]
  );

  const register = useCallback(
    async (name, email, password) => {
      const { data } = await api.post("/api/auth/register", { name, email, password });
      persistAuth(data.token, data.user);
      return data.user;
    },
    [persistAuth]
  );

  const logout = useCallback(async () => {
    try { await api.post("/api/auth/logout"); } catch { /* stateless */ }
    finally { clearAuth(); }
  }, [clearAuth]);

  const value = useMemo(
    () => ({
      user, token, loading,
      isAuthenticated: Boolean(user && token),
      login, register, logout, refreshUser,
    }),
    [user, token, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};