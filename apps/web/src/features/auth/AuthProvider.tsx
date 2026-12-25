import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { appEnv } from '@/lib/env';
import { AuthApiError } from './auth.errors';

export interface OwnerUser {
  id: string;
  name: string;
  email: string;
  role: 'OWNER';
  businessId: string;
  assignedBranchId: null;
  permissions: string[];
}

interface AuthContextValue {
  status: 'loading' | 'authenticated' | 'unauthenticated';
  user: OwnerUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  error?: { code?: string; details?: string[] };
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthContextValue['status']>('loading');
  const [user, setUser] = useState<OwnerUser | null>(null);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void request<{ user: OwnerUser; csrfToken: string }>('/auth/me')
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        setCsrfToken(data.csrfToken);
        setStatus('authenticated');
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setCsrfToken(null);
        setStatus('unauthenticated');
      });
    return () => { active = false; };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const data = await request<{ user: OwnerUser; csrfToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setUser(data.user);
    setCsrfToken(data.csrfToken);
    setStatus('authenticated');
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    await request<{ userId: string; role: 'OWNER' }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  }, []);

  const signOut = useCallback(async () => {
    try {
      await request('/auth/logout', {
        method: 'POST',
        headers: csrfToken ? { 'x-csrf-token': csrfToken } : {},
      });
    } catch (error) {
      if (!(error instanceof AuthApiError && error.status === 401)) throw error;
    }
    setUser(null);
    setCsrfToken(null);
    setStatus('unauthenticated');
  }, [csrfToken]);

  const value = useMemo(() => ({ status, user, signIn, signUp, signOut }), [status, user, signIn, signUp, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider.');
  return value;
}

async function request<T = { success: boolean }>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${appEnv.apiUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'content-type': 'application/json', ...init.headers },
  });
  let body: ApiResponse<T> | undefined;
  try {
    body = await response.json() as ApiResponse<T>;
  } catch {
    body = undefined;
  }
  if (!response.ok) {
    const detail = body?.error?.details?.[0];
    throw new AuthApiError(detail || body?.message || 'Unable to complete the request. Please try again.', response.status, body?.error?.code);
  }
  if (!body) throw new AuthApiError('The server returned an invalid response.', response.status);
  return body.data;
}
