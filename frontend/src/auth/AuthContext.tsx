import { createContext, PropsWithChildren, useCallback, useContext, useMemo, useState } from 'react';
import { http } from '../api/http';
import { Permission, UserSession } from '../types/domain';
import { tokenStore } from './tokenStore';

interface LoginInput {
  username: string;
  password: string;
  totpCode: string;
}

interface AuthContextValue {
  session: UserSession | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => void;
  hasPermission: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<UserSession | null>(() => tokenStore.getSession());

  const login = useCallback(async (input: LoginInput) => {
    const response = await http.post<{ accessToken: string; refreshToken?: string }>('/auth/login', {
      username: input.username,
      password: input.password,
      totpCode: Number(input.totpCode || 0)
    });
    setSession(tokenStore.setSession(response.data.accessToken, response.data.refreshToken));
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      login,
      logout,
      hasPermission: (permission) => Boolean(session?.permissions.includes(permission))
    }),
    [login, logout, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
