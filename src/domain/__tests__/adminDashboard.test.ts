/** The admin dashboard embeds the game list: it must match the app (ids, order of "first N", titles). */
import { CATALOG_ORDER } from '../monetization';
import { ar } from '../../i18n/ar';

// eslint-disable-next-line @typescript-eslint/no-require-imports -- test-only Node API
const { readFileSync } = require('fs') as { readFileSync: (p: string, enc: 'utf8') => string };

it('dashboard game list matches the app catalogue order and titles', () => {
  const html = readFileSync('docs/admin/index.html', 'utf8');
  const json = html.match(/<script type="application\/json" id="game-data">([\s\S]*?)<\/script>/)![1];
  const games = JSON.parse(json) as { id: keyof typeof ar.games; title: string }[];
  expect(games.map((g) => g.id)).toEqual([...CATALOG_ORDER]);
  for (const g of games) expect(g.title).toBe(ar.games[g.id].title);
});

it('published config file is valid', () => {
  const { parseConfig } = jest.requireActual('../monetization');
  const cfg = parseConfig(JSON.parse(readFileSync('docs/config/monetization.json', 'utf8')));
  expect(cfg).not.toBeNull();
});
