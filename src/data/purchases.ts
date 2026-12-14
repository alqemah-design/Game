import Constants from 'expo-constants';
import type { Plan } from '@/domain/monetization';
import { useMonetization } from './monetizationStore';

/**
 * Purchases behind one small interface so the store SDK can be plugged in later without touching
 * the screens.
 *  - 'test'  (now): buying simply unlocks, for trying the flow before the store accounts exist.
 *  - 'store' (release): App Store / Google Play subscriptions – to be connected once the products
 *            exist in both consoles. Until then it refuses instead of unlocking for free.
 * The mode comes from app.json → expo.extra.purchaseMode and must be 'store' for a store release.
 */
export type PurchaseMode = 'test' | 'store';
export const purchaseMode = (): PurchaseMode =>
  (Constants.expoConfig?.extra as { purchaseMode?: string } | undefined)?.purchaseMode === 'store' ? 'store' : 'test';

export type PurchaseResult = 'purchased' | 'cancelled' | 'unavailable';

export async function buy(plan: Plan): Promise<PurchaseResult> {
  if (purchaseMode() === 'test') {
    await new Promise((r) => setTimeout(r, 600));
    useMonetization.getState().setSubscription({ active: true, planId: plan.id, source: 'test', since: Date.now() });
    return 'purchased';
  }
  return 'unavailable';
}

export async function restore(): Promise<boolean> {
  // Test mode keeps the flag locally; store mode will ask the store for active subscriptions.
  return useMonetization.getState().subscription.active;
}

/** Test mode only: lets the parent area undo a test purchase. */
export function cancelTestSubscription() {
  if (purchaseMode() === 'test') useMonetization.getState().setSubscription({ active: false });
}
