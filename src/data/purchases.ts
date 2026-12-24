import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { entitlementFrom, isCancelCode, pickOfferToken } from '@/domain/entitlement';
import type { Plan } from '@/domain/monetization';
import { useMonetization } from './monetizationStore';

/**
 * Purchases behind one small interface, so screens never touch the store SDK.
 *  - 'test'  : buying simply unlocks, for trying the flow without a store (web, dev, test APK).
 *  - 'store' : real App Store / Google Play subscriptions through expo-iap (StoreKit 2 / Play Billing).
 * The mode comes from expo.extra.purchaseMode (app.json), overridable per build with PURCHASE_MODE.
 *
 * In store mode the store is the source of truth: on launch and on every return to the app we ask
 * it for active subscriptions (StoreKit 2 verifies transactions on the device), so renewals,
 * cancellations, refunds and «Ask to Buy» approvals are picked up without a server.
 */
export type PurchaseMode = 'test' | 'store';
export const purchaseMode = (): PurchaseMode =>
  Platform.OS !== 'web' && (Constants.expoConfig?.extra as { purchaseMode?: string } | undefined)?.purchaseMode === 'store' ? 'store' : 'test';

/** 'pending': waiting for approval (Ask to Buy / slow payment) – it unlocks by itself once approved. */
export type PurchaseResult = 'purchased' | 'pending' | 'cancelled' | 'failed' | 'unavailable';

/** Localized prices from the store, by product id (shown instead of the dashboard's price text). */
export const useStorePrices = create<{ prices: Record<string, string> }>(() => ({ prices: {} }));

type Iap = typeof import('expo-iap');
type Purchase = import('expo-iap').Purchase;
type PurchaseError = { code?: string };

let iap: Iap | null = null;
let connecting: Promise<boolean> | null = null;
const offerTokens: Record<string, string> = {};
let waiting: { productId: string; resolve: (r: PurchaseResult) => void } | null = null;

const plans = () => useMonetization.getState().config.plans;
const productIds = () => plans().map((p) => p.productId);

function settle(r: PurchaseResult) {
  const w = waiting;
  waiting = null;
  w?.resolve(r);
}

async function onPurchase(p: Purchase) {
  if (!iap) return;
  if (p.purchaseState === 'pending') {
    if (waiting?.productId === p.productId) settle('pending');
    return;
  }
  if (p.purchaseState !== 'purchased') return;
  try {
    // Subscriptions are not consumable. Finishing acknowledges on Play (else auto-refund after 3 days).
    await iap.finishTransaction({ purchase: p, isConsumable: false });
  } catch {
    // Unfinished transactions are delivered again on next launch; entitlement below still applies.
  }
  await syncEntitlement();
  if (waiting?.productId === p.productId) settle(useMonetization.getState().subscription.active ? 'purchased' : 'failed');
}

function onError(e: PurchaseError) {
  if (!waiting) return;
  settle(isCancelCode(e.code) ? 'cancelled' : e.code === 'already-owned' ? 'purchased' : 'failed');
  if (e.code === 'already-owned') void syncEntitlement();
}

/** Connects once (store mode only). Safe to call often; returns false if the store is unavailable. */
export function connectStore(): Promise<boolean> {
  if (purchaseMode() !== 'store') return Promise.resolve(false);
  if (iap) return Promise.resolve(true);
  if (!connecting) {
    connecting = (async () => {
      try {
        // Loaded only in store builds on a device: the native module does not exist on web or in tests.
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const mod: Iap = require('expo-iap');
        const ok = await mod.initConnection();
        if (!ok) return false;
        mod.purchaseUpdatedListener((p) => { void onPurchase(p); });
        mod.purchaseErrorListener(onError);
        iap = mod;
        return true;
      } catch {
        return false;
      } finally {
        connecting = null;
      }
    })();
  }
  return connecting;
}

/** Asks the store which subscriptions are active and stores the result. Keeps the old state if offline. */
export async function syncEntitlement(): Promise<void> {
  if (!(await connectStore()) || !iap) return;
  const ids = productIds();
  if (ids.length === 0) return;
  try {
    const subs = await iap.getActiveSubscriptions(ids);
    const e = entitlementFrom(subs, plans());
    const cur = useMonetization.getState().subscription;
    if (cur.active !== e.active || cur.planId !== e.planId || cur.source !== 'store') {
      useMonetization.getState().setSubscription({ ...e, source: 'store' });
    }
  } catch {
    // Store unreachable: keep the last known state rather than locking a paying family out.
  }
}

/** Loads localized prices (and Play offer tokens) for the dashboard's plans. */
export async function loadPrices(): Promise<void> {
  if (!(await connectStore()) || !iap) return;
  const ids = productIds();
  if (ids.length === 0) return;
  try {
    const products = (await iap.fetchProducts({ skus: ids, type: 'subs' })) ?? [];
    const prices: Record<string, string> = {};
    for (const p of products) {
      prices[p.id] = p.displayPrice;
      if (p.platform === 'android' && p.type === 'subs') {
        const token = pickOfferToken(p.subscriptionOffers);
        if (token) offerTokens[p.id] = token;
      }
    }
    useStorePrices.setState({ prices });
  } catch {
    // Prices stay as the dashboard's text.
  }
}

/** Called at start and whenever the app comes back to the foreground. */
export async function refreshPurchases(): Promise<void> {
  if (purchaseMode() !== 'store') return;
  await syncEntitlement();
}

export async function buy(plan: Plan): Promise<PurchaseResult> {
  if (purchaseMode() === 'test') {
    await new Promise((r) => setTimeout(r, 600));
    useMonetization.getState().setSubscription({ active: true, planId: plan.id, source: 'test', since: Date.now() });
    return 'purchased';
  }
  if (!(await connectStore()) || !iap) return 'unavailable';
  if (Platform.OS === 'android' && !offerTokens[plan.productId]) await loadPrices();
  const token = offerTokens[plan.productId];
  if (Platform.OS === 'android' && !token) return 'unavailable';
  settle('cancelled'); // a previous flow that never reported back
  const result = new Promise<PurchaseResult>((resolve) => { waiting = { productId: plan.productId, resolve }; });
  try {
    await iap.requestPurchase({
      type: 'subs',
      request: {
        apple: { sku: plan.productId },
        google: { skus: [plan.productId], subscriptionOffers: token ? [{ sku: plan.productId, offerToken: token }] : undefined },
      },
    });
  } catch (e) {
    settle(isCancelCode((e as { code?: string })?.code) ? 'cancelled' : 'failed');
  }
  return result;
}

/** Restores a subscription bought on another device or before reinstalling. */
export async function restore(): Promise<boolean> {
  if (purchaseMode() === 'test') return useMonetization.getState().subscription.active;
  if (!(await connectStore()) || !iap) return false;
  try {
    await iap.restorePurchases();
  } catch {
    // Fall through: active subscriptions are still read below.
  }
  await syncEntitlement();
  return useMonetization.getState().subscription.active;
}

/** Opens the store's own subscription management page (change plan / cancel). */
export async function manageSubscription(): Promise<void> {
  if (!(await connectStore()) || !iap) return;
  const sub = useMonetization.getState().subscription;
  const productId = plans().find((p) => p.id === sub.planId)?.productId;
  try {
    await iap.deepLinkToSubscriptions({ skuAndroid: productId, packageNameAndroid: Constants.expoConfig?.android?.package });
  } catch {
    // Nothing to do: the parent can still manage it from the store app.
  }
}

/** Test mode only: lets the parent area undo a test purchase. */
export function cancelTestSubscription() {
  if (purchaseMode() === 'test') useMonetization.getState().setSubscription({ active: false });
}

/** Links Apple requires next to an auto-renewing subscription offer. */
export function legalLinks(): { terms: string; privacy: string } {
  const extra = (Constants.expoConfig?.extra ?? {}) as { termsUrl?: string; privacyUrl?: string };
  return {
    terms: extra.termsUrl ?? 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
    privacy: extra.privacyUrl ?? 'https://github.com/alqemah-design/Game/blob/claude/kids-brain-games-native-rebuild-rzdrva/docs/PRIVACY.md',
  };
}
