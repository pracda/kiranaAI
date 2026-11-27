import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '@/api/auth';
import * as businessApi from '@/api/businesses';
import { setTokenRefresher } from '@/api/client';
import { businesses as seedBusinesses } from './mockData';
import { deleteItem, getItem, setItem } from './storage';
import { Business } from './types';

type Status = 'loading' | 'signedOut' | 'signedIn';

type SessionUser = {
  fullName: string;
  email?: string;
  phone?: string;
};

const ACCESS_KEY = 'kiranaai.accessToken';
const REFRESH_KEY = 'kiranaai.refreshToken';

function toBusiness(b: businessApi.BusinessResponse): Business {
  return {
    id: b.id,
    name: b.name,
    category: b.category ?? '',
    location: b.address ?? '',
    currency: b.currency,
  };
}

type SessionState = {
  status: Status;
  user: SessionUser | null;
  accessToken: string | null;
  businesses: Business[];
  currentBusiness: Business | null;
};

type SessionContextValue = SessionState & {
  /** Real backend auth. Throw on failure so callers can show a message. */
  signInWithPassword: (email: string, password: string) => Promise<{ hasBusiness: boolean }>;
  signUp: (input: { fullName: string; email: string; phone?: string; password: string }) => Promise<void>;
  createBusiness: (input: {
    name: string;
    category?: string;
    address?: string;
    currency?: string;
    language?: string;
  }) => Promise<Business>;
  /** Offline/demo entry for previewing without a backend. */
  continueDemo: () => void;
  signOut: () => Promise<void>;
  selectBusiness: (businessId: string) => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({
    status: 'loading',
    user: null,
    accessToken: null,
    businesses: [],
    currentBusiness: null,
  });

  const applySignedIn = useCallback(
    (user: SessionUser, accessToken: string, businesses: Business[]) => {
      setState({
        status: 'signedIn',
        user,
        accessToken,
        businesses,
        currentBusiness: businesses[0] ?? null,
      });
    },
    [],
  );

  // Restore a saved session on launch.
  useEffect(() => {
    let active = true;
    (async () => {
      const accessToken = await getItem(ACCESS_KEY);
      if (!accessToken) {
        if (active) setState((s) => ({ ...s, status: 'signedOut' }));
        return;
      }
      try {
        const [user, businesses] = await Promise.all([
          authApi.me(accessToken),
          businessApi.listBusinesses(accessToken),
        ]);
        if (active) {
          applySignedIn(
            { fullName: user.fullName, email: user.email, phone: user.phone },
            accessToken,
            businesses.map(toBusiness),
          );
        }
      } catch {
        await deleteItem(ACCESS_KEY);
        await deleteItem(REFRESH_KEY);
        if (active) setState((s) => ({ ...s, status: 'signedOut' }));
      }
    })();
    return () => {
      active = false;
    };
  }, [applySignedIn]);

  // Register a silent-refresh handler the API client calls on a 401.
  useEffect(() => {
    setTokenRefresher(async () => {
      const refreshToken = await getItem(REFRESH_KEY);
      if (!refreshToken) return null;
      try {
        const tokens = await authApi.refresh(refreshToken);
        await setItem(ACCESS_KEY, tokens.accessToken);
        await setItem(REFRESH_KEY, tokens.refreshToken);
        setState((s) => ({ ...s, accessToken: tokens.accessToken }));
        return tokens.accessToken;
      } catch {
        await deleteItem(ACCESS_KEY);
        await deleteItem(REFRESH_KEY);
        setState((s) => ({ ...s, status: 'signedOut', user: null, accessToken: null, currentBusiness: null }));
        return null;
      }
    });
    return () => setTokenRefresher(null);
  }, []);

  const value = useMemo<SessionContextValue>(() => {
    const signInWithPassword = async (email: string, password: string) => {
      const tokens = await authApi.login({ email, password });
      await setItem(ACCESS_KEY, tokens.accessToken);
      await setItem(REFRESH_KEY, tokens.refreshToken);
      const [user, businesses] = await Promise.all([
        authApi.me(tokens.accessToken),
        businessApi.listBusinesses(tokens.accessToken),
      ]);
      const mapped = businesses.map(toBusiness);
      applySignedIn(
        { fullName: user.fullName, email: user.email, phone: user.phone },
        tokens.accessToken,
        mapped,
      );
      return { hasBusiness: mapped.length > 0 };
    };

    return {
      ...state,
      signInWithPassword,
      signUp: async (input) => {
        await authApi.register({
          email: input.email,
          password: input.password,
          fullName: input.fullName,
          phone: input.phone,
        });
        await signInWithPassword(input.email, input.password);
      },
      createBusiness: async (input) => {
        const token = state.accessToken;
        // Demo mode (no token): create locally so the flow still works offline.
        const created = token
          ? toBusiness(await businessApi.createBusiness(token, input))
          : {
              id: `b${Date.now()}`,
              name: input.name,
              category: input.category ?? '',
              location: input.address ?? '',
              currency: input.currency ?? 'NPR',
            };
        setState((s) => ({
          ...s,
          businesses: [...s.businesses, created],
          currentBusiness: created,
        }));
        return created;
      },
      continueDemo: () =>
        setState({
          status: 'signedIn',
          user: { fullName: 'Shop Owner' },
          accessToken: null,
          businesses: seedBusinesses,
          currentBusiness: seedBusinesses[0] ?? null,
        }),
      signOut: async () => {
        await deleteItem(ACCESS_KEY);
        await deleteItem(REFRESH_KEY);
        setState({
          status: 'signedOut',
          user: null,
          accessToken: null,
          businesses: [],
          currentBusiness: null,
        });
      },
      selectBusiness: (businessId) =>
        setState((s) => ({
          ...s,
          currentBusiness: s.businesses.find((b) => b.id === businessId) ?? s.currentBusiness,
        })),
    };
  }, [state, applySignedIn]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within a SessionProvider');
  return ctx;
}
