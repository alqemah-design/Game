import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_CONFIG, parseConfig, type MonetizationConfig } from '@/domain/monetization';
import { kvStorage } from './storage';

/**
 * Freemium state for this device: the last good config from the dashboard and the subscription.
 * The subscription belongs to the device / store account (shared by all children on it).
 */
export type Subscription = { active: boolean; planId?: string; source?: 'test' | 'store'; since?: number };

type State = {
  config: MonetizationConfig;
  fetchedAt: number;
  subscription: Subscription;
  setConfig: (c: MonetizationConfig, at: number) => void;
  setSubscription: (s: Subscription) => void;
};

export const useMonetization = create<State>()(
  persist(
    (set) => ({
      config: DEFAULT_CONFIG,
      fetchedAt: 0,
      subscription: { active: false },
      setConfig: (config, fetchedAt) => set({ config, fetchedAt }),
      setSubscription: (subscription) => set({ subscription }),
    }),
    {
      name: 'kbg.monetization',
      version: 1,
      storage: createJSONStorage(() => kvStorage),
      partialize: ({ config, fetchedAt, subscription }) => ({ config, fetchedAt, subscription }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        const sub = p.subscription && typeof p.subscription.active === 'boolean' ? p.subscription : { active: false };
        return { ...current, config: parseConfig(p.config) ?? DEFAULT_CONFIG, fetchedAt: Number(p.fetchedAt) || 0, subscription: sub };
      },
    },
  ),
);
