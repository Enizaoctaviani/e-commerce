'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  DummyAccountRole,
  DummyAccountStatus,
  PublicAccount,
} from '@/lib/types';

export interface DummyAccountInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  role?: DummyAccountRole;
  status?: DummyAccountStatus;
  address?: string;
}

export interface DummyAccountUpdateInput {
  name: string;
  email: string;
  phone: string;
  password?: string;
  role: DummyAccountRole;
  status: DummyAccountStatus;
  address?: string;
}

export interface ActionResult<T = PublicAccount> {
  ok: boolean;
  message: string;
  data?: T;
}

interface AuthContextValue {
  accounts: PublicAccount[];
  currentUser: PublicAccount | null;
  isAdmin: boolean;
  ready: boolean;
  refreshSession: () => Promise<void>;
  refreshAccounts: () => Promise<void>;
  login: (email: string, password: string) => Promise<ActionResult>;
  loginAs: (accountId: string) => Promise<ActionResult>;
  register: (input: DummyAccountInput, autoLogin?: boolean) => Promise<ActionResult>;
  logout: () => Promise<void>;
  createAccount: (input: DummyAccountInput) => Promise<ActionResult>;
  updateAccount: (id: string, input: DummyAccountUpdateInput) => Promise<ActionResult>;
  deleteAccount: (id: string) => Promise<ActionResult>;
  toggleAccountStatus: (id: string) => Promise<ActionResult>;
  resetAccounts: () => Promise<ActionResult<PublicAccount[]>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function DummyAuthProvider({
  children,
  initialUser = null,
}: {
  children: React.ReactNode;
  initialUser?: PublicAccount | null;
}) {
  const [accounts, setAccounts] = useState<PublicAccount[]>([]);
  const [currentUser, setCurrentUser] = useState<PublicAccount | null>(initialUser);
  const [ready, setReady] = useState(Boolean(initialUser !== undefined));

  const refreshAccounts = useCallback(async () => {
    try {
      const res = await fetch('/api/accounts', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as { accounts?: PublicAccount[] };
      if (Array.isArray(data.accounts)) {
        setAccounts(data.accounts);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as { user?: PublicAccount | null };
      setCurrentUser(data.user || null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/api/accounts', { credentials: 'include', cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([meData, accData]) => {
      if (!active) return;
      if (meData && 'user' in meData) {
        setCurrentUser((meData as { user: PublicAccount | null }).user || null);
      }
      if (accData && Array.isArray((accData as { accounts?: PublicAccount[] }).accounts)) {
        setAccounts((accData as { accounts: PublicAccount[] }).accounts);
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          message: string;
          user?: PublicAccount;
        };
        if (data.ok && data.user) {
          setCurrentUser(data.user);
        }
        return {
          ok: Boolean(data.ok),
          message: data.message || (data.ok ? 'Login berhasil.' : 'Login gagal.'),
          data: data.user,
        };
      } catch {
        return { ok: false, message: 'Gagal terhubung ke server Next.js.' };
      }
    },
    []
  );

  const loginAs = useCallback(async (accountId: string): Promise<ActionResult> => {
    try {
      const res = await fetch('/api/auth/login-as', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message: string;
        user?: PublicAccount;
      };
      if (data.ok && data.user) {
        setCurrentUser(data.user);
      }
      return {
        ok: Boolean(data.ok),
        message: data.message || (data.ok ? 'Login berhasil.' : 'Login gagal.'),
        data: data.user,
      };
    } catch {
      return { ok: false, message: 'Gagal terhubung ke server Next.js.' };
    }
  }, []);

  const register = useCallback(
    async (
      input: DummyAccountInput,
      autoLogin = true
    ): Promise<ActionResult> => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...input, autoLogin }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          message: string;
          user?: PublicAccount;
          autoLoggedIn?: boolean;
        };
        if (data.ok && data.user) {
          setAccounts((prev) => [data.user!, ...prev]);
          if (data.autoLoggedIn) {
            setCurrentUser(data.user);
          }
        }
        return {
          ok: Boolean(data.ok),
          message:
            data.message ||
            (data.ok ? 'Pendaftaran berhasil.' : 'Pendaftaran gagal.'),
          data: data.user,
        };
      } catch {
        return { ok: false, message: 'Gagal terhubung ke server Next.js.' };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      setCurrentUser(null);
    }
  }, []);

  const createAccount = useCallback(
    async (input: DummyAccountInput): Promise<ActionResult> => {
      try {
        const res = await fetch('/api/accounts', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          ok: boolean;
          message: string;
          account?: PublicAccount;
        };
        if (data.ok && data.account) {
          setAccounts((prev) => [data.account!, ...prev]);
        }
        return {
          ok: Boolean(data.ok),
          message:
            data.message || (data.ok ? 'Akun dibuat.' : 'Gagal membuat akun.'),
          data: data.account,
        };
      } catch {
        return { ok: false, message: 'Gagal terhubung ke server Next.js.' };
      }
    },
    []
  );

  const updateAccount = useCallback(
    async (
      id: string,
      input: DummyAccountUpdateInput
    ): Promise<ActionResult> => {
      try {
        const res = await fetch(`/api/accounts/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          ok: boolean;
          message: string;
          account?: PublicAccount;
          loggedOut?: boolean;
        };
        if (data.ok && data.account) {
          setAccounts((prev) =>
            prev.map((a) => (a.id === id ? data.account! : a))
          );
          if (data.loggedOut) {
            setCurrentUser(null);
          } else {
            setCurrentUser((prev) =>
              prev?.id === id ? data.account! : prev
            );
          }
        }
        return {
          ok: Boolean(data.ok),
          message:
            data.message ||
            (data.ok ? 'Akun diperbarui.' : 'Gagal memperbarui akun.'),
          data: data.account,
        };
      } catch {
        return { ok: false, message: 'Gagal terhubung ke server Next.js.' };
      }
    },
    []
  );

  const deleteAccount = useCallback(async (id: string): Promise<ActionResult> => {
    try {
      const res = await fetch(`/api/accounts/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = (await res.json()) as {
        ok: boolean;
        message: string;
        loggedOut?: boolean;
      };
      if (data.ok) {
        setAccounts((prev) => prev.filter((a) => a.id !== id));
        if (data.loggedOut) {
          setCurrentUser(null);
        }
      }
      return {
        ok: Boolean(data.ok),
        message:
          data.message || (data.ok ? 'Akun dihapus.' : 'Gagal menghapus akun.'),
      };
    } catch {
      return { ok: false, message: 'Gagal terhubung ke server Next.js.' };
    }
  }, []);

  const toggleAccountStatus = useCallback(
    async (id: string): Promise<ActionResult> => {
      const existing = accounts.find((a) => a.id === id);
      if (!existing) {
        return { ok: false, message: 'Akun tidak ditemukan.' };
      }
      const nextStatus: DummyAccountStatus =
        existing.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      return updateAccount(id, {
        name: existing.name,
        email: existing.email,
        phone: existing.phone,
        role: existing.role,
        status: nextStatus,
        address: existing.address,
      });
    },
    [accounts, updateAccount]
  );

  const resetAccounts = useCallback(async (): Promise<
    ActionResult<PublicAccount[]>
  > => {
    try {
      const res = await fetch('/api/accounts/reset', {
        method: 'POST',
        credentials: 'include',
      });
      const data = (await res.json()) as {
        ok: boolean;
        message: string;
        accounts?: PublicAccount[];
      };
      if (data.ok && Array.isArray(data.accounts)) {
        setAccounts(data.accounts);
        setCurrentUser(null);
      }
      return {
        ok: Boolean(data.ok),
        message:
          data.message || (data.ok ? 'Data akun direset.' : 'Gagal mereset data.'),
        data: data.accounts,
      };
    } catch {
      return { ok: false, message: 'Gagal terhubung ke server Next.js.' };
    }
  }, []);

  const isAdmin = Boolean(
    currentUser && currentUser.role === 'ADMIN' && currentUser.status === 'ACTIVE'
  );

  return (
    <AuthContext.Provider
      value={{
        accounts,
        currentUser,
        isAdmin,
        ready,
        refreshSession,
        refreshAccounts,
        login,
        loginAs,
        register,
        logout,
        createAccount,
        updateAccount,
        deleteAccount,
        toggleAccountStatus,
        resetAccounts,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useDummyAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useDummyAuth must be used within DummyAuthProvider');
  }
  return ctx;
}

export const useAuth = useDummyAuth;
