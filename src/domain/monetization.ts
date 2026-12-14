/**
 * Freemium rules. The admin dashboard publishes a small JSON file; the app reads it and decides
 * which games are free. Pure functions only (no network, no storage) so they are fully testable.
 *
 * Modes:
 *  - allFree   every game is free, no paywall (the default, and the safe fallback)
 *  - freeCount the first N games in the catalogue order are free, the rest need the subscription
 *  - freeList  exactly the games ticked in the dashboard are free
 */
import { GAMES } from './games/catalog';
import type { GameId } from './types';

export type MonetizationMode = 'allFree' | 'freeCount' | 'freeList';

export type Plan = {
  id: string;
  /** Store product id (App Store / Google Play), e.g. "kidsbrain.premium.monthly". */
  productId: string;
  label: { ar: string; en: string };
  /** Shown until the store reports the real localized price. */
  priceLabel: { ar: string; en: string };
  highlight?: boolean;
};

export type MonetizationConfig = {
  version: 1;
  mode: MonetizationMode;
  freeCount: number;
  freeGames: GameId[];
  plans: Plan[];
  updatedAt?: string;
};

export const DEFAULT_CONFIG: MonetizationConfig = {
  version: 1,
  mode: 'allFree',
  freeCount: 8,
  freeGames: [],
  plans: [],
};

/** Order in which "the first N games" are counted: the order shown on the home screen. */
export const CATALOG_ORDER: readonly GameId[] = (['3-5', '5-7', '7-9'] as const).flatMap((band) =>
  GAMES.filter((g) => g.ages === band).map((g) => g.id),
);

const KNOWN = new Set<string>(GAMES.map((g) => g.id));
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, d = '') => (typeof v === 'string' ? v.slice(0, 80) : d);
const label = (v: unknown, d: { ar: string; en: string }) =>
  isObj(v) ? { ar: str(v.ar, d.ar), en: str(v.en, d.en) } : d;

/**
 * Validates a downloaded config. Anything unknown or malformed is dropped; a file that is not a
 * valid config at all returns null (the app then keeps its last good config).
 */
export function parseConfig(raw: unknown): MonetizationConfig | null {
  if (!isObj(raw) || raw.version !== 1) return null;
  const mode: MonetizationMode | null =
    raw.mode === 'allFree' || raw.mode === 'freeCount' || raw.mode === 'freeList' ? raw.mode : null;
  if (!mode) return null;
  const freeCount = typeof raw.freeCount === 'number' && Number.isFinite(raw.freeCount)
    ? Math.max(0, Math.min(GAMES.length, Math.floor(raw.freeCount)))
    : DEFAULT_CONFIG.freeCount;
  const freeGames = Array.isArray(raw.freeGames)
    ? [...new Set(raw.freeGames.filter((g): g is GameId => typeof g === 'string' && KNOWN.has(g)))]
    : [];
  const plans: Plan[] = Array.isArray(raw.plans)
    ? raw.plans.filter(isObj).slice(0, 4).flatMap((p) => {
      const id = str(p.id), productId = str(p.productId);
      if (!id || !productId) return [];
      return [{
        id, productId,
        label: label(p.label, { ar: id, en: id }),
        priceLabel: label(p.priceLabel, { ar: '', en: '' }),
        highlight: p.highlight === true,
      }];
    })
    : [];
  return { version: 1, mode, freeCount, freeGames, plans, updatedAt: str(raw.updatedAt) || undefined };
}

/** The set of free games under a config. */
export function freeGames(config: MonetizationConfig): Set<GameId> {
  switch (config.mode) {
    case 'allFree': return new Set(CATALOG_ORDER);
    case 'freeCount': return new Set(CATALOG_ORDER.slice(0, config.freeCount));
    case 'freeList': return new Set(config.freeGames);
  }
}

export type Access = 'free' | 'premium' | 'locked';

/** Can this child open this game? 'premium' = only open because of the subscription. */
export function gameAccess(id: GameId, config: MonetizationConfig, subscribed: boolean): Access {
  if (freeGames(config).has(id)) return 'free';
  return subscribed ? 'premium' : 'locked';
}

/** True when the app should offer the subscription at all. */
export const paywallActive = (config: MonetizationConfig) =>
  config.mode !== 'allFree' && freeGames(config).size < CATALOG_ORDER.length;
