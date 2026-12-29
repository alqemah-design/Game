import { COLORING_PAGES, PAGE_BY_ID, viewBoxOf } from '../content/coloringPages';
import { PACK_PAGES } from '../content/coloringPack';
import { unlockedColoringPages } from '../rewards/rewards';

describe('colouring pack', () => {
  it('adds the twelve drawn pages with all 125 areas, a background and line art', () => {
    expect(PACK_PAGES).toHaveLength(12);
    expect(PACK_PAGES.reduce((n, p) => n + p.regions.filter((r) => r.id !== 'background').length, 0)).toBe(125);
    for (const p of PACK_PAGES) {
      expect(p.outline && p.outline.length > 100).toBe(true);
      expect(p.regions[0].id).toBe('background');
      expect(new Set(p.regions.map((r) => r.id)).size).toBe(p.regions.length);
      expect(viewBoxOf(p)[2]).toBeGreaterThan(0);
    }
  });

  it('keeps page ids unique and opens the new pages for every child', () => {
    expect(Object.keys(PAGE_BY_ID)).toHaveLength(COLORING_PAGES.length);
    const open = unlockedColoringPages([]);
    for (const p of PACK_PAGES) expect(open).toContain(p.id);
    expect(open).toContain('cat');
    expect(open).not.toContain('dragon');
  });
});
