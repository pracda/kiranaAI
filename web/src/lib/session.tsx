"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, Business, User } from "./api";

const KEY = "kiranaai.web.token";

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
    const token = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    if (!token) {
      setState((s) => ({ ...s, status: "signedOut" }));
      return;
    }
    Promise.all([api.me(token), api.listBusinesses(token)])
      .then(([user, businesses]) => enter(user, token, businesses))
      .catch(() => {
        window.localStorage.removeItem(KEY);
        setState((s) => ({ ...s, status: "signedOut" }));
      });
  }, [enter]);

  const value = useMemo<SessionValue>(() => {
    const doSignIn = async (email: string, password: string) => {
      const tokens = await api.login({ email, password });
      window.localStorage.setItem(KEY, tokens.accessToken);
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
        window.localStorage.removeItem(KEY);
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
