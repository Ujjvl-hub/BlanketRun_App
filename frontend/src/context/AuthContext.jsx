/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { authService, ROLES } from "../services/authService";
import { setAuthTokenProvider, setUnauthorizedHandler } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [status, setStatus] = useState("loading");
  const tokenRef = useRef(null);

  const applySession = useCallback((session) => {
    tokenRef.current = session?.token ?? null;
    setToken(session?.token ?? null);
    setUser(session?.user ?? null);
    setStatus(session ? "authenticated" : "unauthenticated");
  }, []);

  // Restore a saved session once on load.
  useEffect(() => {
    let cancelled = false;
    authService
      .restoreSession()
      .then((session) => {
        if (!cancelled) applySession(session);
      })
      .catch(() => {
        if (!cancelled) applySession(null);
      });
    return () => {
      cancelled = true;
    };
  }, [applySession]);

  // Let api.js attach the token and react to expired sessions.
  useEffect(() => {
    setAuthTokenProvider(() => tokenRef.current);
    setUnauthorizedHandler(() => {
      authService.logout();
      applySession(null);
    });
    return () => {
      setAuthTokenProvider(null);
      setUnauthorizedHandler(null);
    };
  }, [applySession]);

  const register = useCallback(
    async (details) => {
      const session = await authService.register(details);
      applySession(session);
      return session.user;
    },
    [applySession]
  );

  const login = useCallback(
    async (credentials) => {
      const session = await authService.login(credentials);
      applySession(session);
      return session.user;
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    applySession(null);
  }, [applySession]);

  const value = useMemo(
    () => ({
      user,
      token,
      status,
      isAuthenticated: status === "authenticated",
      isDonor: user?.role === ROLES.DONOR,
      isShelter: user?.role === ROLES.SHELTER,
      register,
      login,
      logout,
    }),
    [user, token, status, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>.");
  return ctx;
}