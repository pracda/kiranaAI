import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { businesses as seedBusinesses } from './mockData';
import { Business } from './types';

type Status = 'signedOut' | 'signedIn';

type SessionUser = {
  fullName: string;
  email?: string;
  phone?: string;
};

type SessionState = {
  status: Status;
  user: SessionUser | null;
  accessToken: string | null;
  businesses: Business[];
  currentBusiness: Business | null;
};

type SessionContextValue = SessionState & {
  /** Enter the app for preview/demo without a running backend. */
  continueDemo: () => void;
  signIn: (user: SessionUser, accessToken?: string) => void;
  signOut: () => void;
  selectBusiness: (businessId: string) => void;
  addBusiness: (input: Omit<Business, 'id'>) => Business;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({
    status: 'signedOut',
    user: null,
    accessToken: null,
    businesses: seedBusinesses,
    currentBusiness: null,
  });

  const value = useMemo<SessionContextValue>(() => {
    const enter = (user: SessionUser, accessToken?: string) =>
      setState((s) => ({
        ...s,
        status: 'signedIn',
        user,
        accessToken: accessToken ?? null,
        currentBusiness: s.currentBusiness ?? s.businesses[0] ?? null,
      }));

    return {
      ...state,
      continueDemo: () => enter({ fullName: 'Shop Owner' }),
      signIn: (user, accessToken) => enter(user, accessToken),
      signOut: () =>
        setState((s) => ({ ...s, status: 'signedOut', user: null, accessToken: null, currentBusiness: null })),
      selectBusiness: (businessId) =>
        setState((s) => ({
          ...s,
          currentBusiness: s.businesses.find((b) => b.id === businessId) ?? s.currentBusiness,
        })),
      addBusiness: (input) => {
        const created: Business = { ...input, id: `b${Date.now()}` };
        setState((s) => ({
          ...s,
          businesses: [...s.businesses, created],
          currentBusiness: created,
        }));
        return created;
      },
    };
  }, [state]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within a SessionProvider');
  return ctx;
}
