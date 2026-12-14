import { CATALOG_ORDER, DEFAULT_CONFIG, freeGames, gameAccess, parseConfig, paywallActive } from '../monetization';
import { GAMES } from '../games/catalog';

const cfg = (o: object) => parseConfig({ version: 1, ...o })!;

describe('monetization', () => {
  it('default is all free with no paywall', () => {
    expect(freeGames(DEFAULT_CONFIG).size).toBe(GAMES.length);
    expect(paywallActive(DEFAULT_CONFIG)).toBe(false);
    for (const g of GAMES) expect(gameAccess(g.id, DEFAULT_CONFIG, false)).toBe('free');
  });

  it('freeCount: first N games in home-screen order are free, the rest locked until subscribed', () => {
    const c = cfg({ mode: 'freeCount', freeCount: 5 });
    expect([...freeGames(c)]).toEqual(CATALOG_ORDER.slice(0, 5));
    const locked = CATALOG_ORDER[5];
    expect(gameAccess(locked, c, false)).toBe('locked');
    expect(gameAccess(locked, c, true)).toBe('premium');
    expect(gameAccess(CATALOG_ORDER[0], c, false)).toBe('free');
    expect(paywallActive(c)).toBe(true);
  });

  it('freeList: exactly the chosen games are free; unknown ids are ignored', () => {
    const c = cfg({ mode: 'freeList', freeGames: ['maze', 'maze', 'noSuchGame', 'market'] });
    expect([...freeGames(c)].sort()).toEqual(['market', 'maze']);
    expect(gameAccess('shapeMatch', c, false)).toBe('locked');
  });

  it('freeCount ≥ all games behaves like all free (no paywall)', () => {
    const c = cfg({ mode: 'freeCount', freeCount: 999 });
    expect(c.freeCount).toBe(GAMES.length);
    expect(paywallActive(c)).toBe(false);
  });

  it('rejects broken files so the app keeps its last good config', () => {
    for (const bad of [null, 42, 'x', {}, { version: 2, mode: 'allFree' }, { version: 1, mode: 'everythingPaid' }])
      expect(parseConfig(bad)).toBeNull();
  });

  it('sanitises plans', () => {
    const c = cfg({
      mode: 'freeCount', freeCount: 3,
      plans: [
        { id: 'monthly', productId: 'kidsbrain.premium.monthly', label: { ar: 'شهري', en: 'Monthly' }, priceLabel: { ar: '١٤٫٩٩ ر.س', en: 'SAR 14.99' } },
        { id: 'broken' },
        { id: 'yearly', productId: 'kidsbrain.premium.yearly', highlight: true },
      ],
    });
    expect(c.plans.map((p) => p.id)).toEqual(['monthly', 'yearly']);
    expect(c.plans[1]).toMatchObject({ highlight: true, label: { ar: 'yearly', en: 'yearly' } });
  });
});
