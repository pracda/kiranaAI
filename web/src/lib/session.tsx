"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, Business, setTokenRefresher, User } from "./api";

const KEY = "kiranaai.web.token";
const REFRESH_KEY = "kiranaai.web.refreshToken";

const getStored = (k: string) => (typeof window !== "undefined" ? window.localStorage.getItem(k) : null);
const setStored = (k: string, v: string) => {
  if (typeof window !== "undefined") window.localStorage.setItem(k, v);
};
const clearStored = () => {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(KEY);
    window.localStorage.removeItem(REFRESH_KEY);
  }
};

type Status = "loading" | "signedOut" | "signedIn";

type SessionUser = Pick<User, "fullName" | "email">;

type State = {
  status: Status;
  user: SessionUser | null;
  accessToken: string | null;
  businesses: Business[];
  currentBusiness: Business | null;
};

type SessionValue = State & {
  signIn: (email: string, password: string) => Promise<{ hasBusiness: boolean }>;
  signUp: (b: { fullName: string; email: string; phone?: string; password: string }) => Promise<void>;
  signOut: () => void;
  selectBusiness: (id: string) => void;
  createBusiness: (b: { name: string; category?: string; address?: string }) => Promise<Business>;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({
    status: "loading",
    user: null,
    accessToken: null,
    businesses: [],
    currentBusiness: null,
  });

  const enter = useCallback((user: SessionUser, token: string, businesses: Business[]) => {
    setState({
      status: "signedIn",
      user,
      accessToken: token,
      businesses,
      currentBusiness: businesses[0] ?? null,
    });
  }, []);

  useEffect(() => {
    const token = getStored(KEY);
    if (!token) {
      setState((s) => ({ ...s, status: "signedOut" }));
      return;
    }
    Promise.all([api.me(token), api.listBusinesses(token)])
      .then(([user, businesses]) => enter(user, token, businesses))
      .catch(() => {
        clearStored();
        setState((s) => ({ ...s, status: "signedOut" }));
      });
  }, [enter]);

  // Register a silent-refresh handler the API client calls on a 401.
  useEffect(() => {
    setTokenRefresher(async () => {
      const refreshToken = getStored(REFRESH_KEY);
      if (!refreshToken) return null;
      try {
        const tokens = await api.refresh(refreshToken);
        setStored(KEY, tokens.accessToken);
        setStored(REFRESH_KEY, tokens.refreshToken);
        setState((s) => ({ ...s, accessToken: tokens.accessToken }));
        return tokens.accessToken;
      } catch {
        clearStored();
        setState({ status: "signedOut", user: null, accessToken: null, businesses: [], currentBusiness: null });
        return null;
      }
    });
    return () => setTokenRefresher(null);
  }, []);

  const value = useMemo<SessionValue>(() => {
    const doSignIn = async (email: string, password: string) => {
      const tokens = await api.login({ email, password });
      setStored(KEY, tokens.accessToken);
      setStored(REFRESH_KEY, tokens.refreshToken);
      const [user, businesses] = await Promise.all([
        api.me(tokens.accessToken),
        api.listBusinesses(tokens.accessToken),
      ]);
      enter(user, tokens.accessToken, businesses);
      return { hasBusiness: businesses.length > 0 };
    };

    return {
      ...state,
      signIn: doSignIn,
      signUp: async (b) => {
        await api.register({ email: b.email, password: b.password, fullName: b.fullName, phone: b.phone });
        await doSignIn(b.email, b.password);
      },
      signOut: () => {
        clearStored();
        setState({ status: "signedOut", user: null, accessToken: null, businesses: [], currentBusiness: null });
      },
      selectBusiness: (id) =>
        setState((s) => ({ ...s, currentBusiness: s.businesses.find((b) => b.id === id) ?? s.currentBusiness })),
      createBusiness: async (input) => {
        const created = await api.createBusiness(state.accessToken as string, input);
        setState((s) => ({ ...s, businesses: [...s.businesses, created], currentBusiness: created }));
        return created;
      },
    };
  }, [state, enter]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}

/** Convenience: the request context for tenant-scoped calls, or null if not ready. */
export function useCtx(): { accessToken: string; businessId: string } | null {
  const { accessToken, currentBusiness } = useSession();
  if (!accessToken || !currentBusiness) return null;
  return { accessToken, businessId: currentBusiness.id };
}
