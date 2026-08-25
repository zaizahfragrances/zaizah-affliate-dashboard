import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '../api/auth';
import { clearAuth } from '../api/client';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  affiliate?: {
    id: string;
    name: string;
    phone?: string | null;
    referralCode: string;
    referralLink: string;
    tier: string;
    membershipType: string;
    status: string;
    unpaidBalance: number;
    coinsBalance: number;
    lifetimeCommission: number;
    application?: {
      status: string;
      notes?: string | null;
      createdAt: string;
    } | null;
  };
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithMagicToken: (token: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser() {
    try {
      const me = await authApi.me();
      setUser(me);
    } catch {
      setUser(null);
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      refreshUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(email: string, password: string) {
    const { accessToken, refreshToken } = await authApi.login({ email, password });
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    await refreshUser();
  }

  async function loginWithMagicToken(token: string) {
    const { accessToken, refreshToken } = await authApi.verifyMagicLink(token);
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    await refreshUser();
  }

  function logout() {
    const rt = localStorage.getItem('refreshToken');
    if (rt) authApi.logout(rt).catch(() => {});
    clearAuth();
    setUser(null);
  }

  return (
    <Ctx.Provider value={{ user, loading, login, loginWithMagicToken, logout, refreshUser }}>
      {children}
    </Ctx.Provider>
  );
}
