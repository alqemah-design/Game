import { useCallback } from 'react';
import { freeGames, gameAccess, paywallActive } from '@/domain/monetization';
import type { GameId } from '@/domain/types';
import { useMonetization } from '@/data/monetizationStore';

/** Access to games under the current dashboard config and subscription. */
export function useAccess() {
  const config = useMonetization((s) => s.config);
  const subscribed = useMonetization((s) => s.subscription.active);
  const access = useCallback((id: GameId) => gameAccess(id, config, subscribed), [config, subscribed]);
  /** Games the child can open right now (all of them when subscribed). */
  const allowed = subscribed ? undefined : freeGames(config);
  return { access, isLocked: (id: GameId) => access(id) === 'locked', subscribed, paywall: paywallActive(config), config, allowed };
}
