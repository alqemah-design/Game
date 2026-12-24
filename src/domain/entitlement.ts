import type { Plan } from './monetization';

/**
 * Pure rules for turning what the store reports into the app's subscription state.
 * Kept free of the store SDK so they can be tested.
 */

export type ActiveSub = { productId: string; isActive: boolean; transactionDate?: number };

/** Active when the store reports an active subscription to one of the dashboard's plans. */
export function entitlementFrom(subs: readonly ActiveSub[], plans: readonly Plan[]): { active: boolean; planId?: string; since?: number } {
  const hit = subs.find((s) => s.isActive && plans.some((p) => p.productId === s.productId));
  if (!hit) return { active: false };
  return { active: true, planId: plans.find((p) => p.productId === hit.productId)?.id, since: hit.transactionDate };
}

export type StoreOffer = { offerTokenAndroid?: string | null; offerTagsAndroid?: readonly string[] | null; basePlanIdAndroid?: string | null };

/**
 * Google Play needs an offer token to buy a subscription. Prefer the plain base plan (no offer tags,
 * i.e. no trial or promo the developer did not mean to show here), otherwise the first offer.
 */
export function pickOfferToken(offers: readonly StoreOffer[] | null | undefined): string | undefined {
  const usable = (offers ?? []).filter((o) => !!o.offerTokenAndroid);
  const plain = usable.find((o) => !o.offerTagsAndroid?.length);
  return (plain ?? usable[0])?.offerTokenAndroid ?? undefined;
}

/** Store error codes that just mean «the parent changed their mind». */
export const isCancelCode = (code: string | undefined) => code === 'user-cancelled';
