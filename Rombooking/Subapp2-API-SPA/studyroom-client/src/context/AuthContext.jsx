import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService.js';
import { clearAuth, loadAuth, saveAuth } from '../services/authStorage.js';
import { setUnauthorizedHandler } from '../services/apiClient.js';

const AuthContext = createContext(null);

/** Holds the logged-in user for the whole app and exposes login, register and logout. */
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => loadAuth());

  const logout = useCallback(() => {
    clearAuth();
    setAuth(null);
  }, []);

  // If the API answers 401 to a request with a token, the token is no longer valid
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // On start-up, confirm a stored token with the server and refresh the user details
  useEffect(() => {
    if (!loadAuth()) return;
    authService.me()
      .then((user) => setAuth((current) => {
        if (!current) return current;
        const next = { ...current, user };
        saveAuth(next);
        return next;
      }))
      .catch(() => {
        // A 401 already logs out through the handler; other errors keep the stored login
      });
  }, []);

  const startSession = useCallback((response) => {
    saveAuth(response);
    setAuth(response);
    return response.user;
  }, []);

  const login = useCallback(
    async (email, password) => startSession(await authService.login(email, password)),
    [startSession],
  );

  const register = useCallback(
    async (data) => startSession(await authService.register(data)),
    [startSession],
  );

  const updateUser = useCallback((user) => {
    setAuth((current) => {
      if (!current) return current;
      const next = { ...current, user };
      saveAuth(next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({
    user: auth?.user ?? null,
    isAuthenticated: Boolean(auth),
    isAdmin: auth?.user?.roles?.includes('Admin') ?? false,
    login,
    register,
    logout,
    updateUser,
  }), [auth, login, register, logout, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
