import Constants from 'expo-constants';
import { parseConfig } from '@/domain/monetization';
import { useMonetization } from './monetizationStore';

/**
 * Downloads the public freemium settings published by the admin dashboard.
 * - Plain GET of a static JSON file: no identifiers, no cookies, nothing about the child is sent.
 * - Tries each URL in turn (primary, then backup), 5 s timeout each.
 * - Offline or broken file: the last good config stays in use (default: everything free).
 */
const DEFAULT_URLS = [
  'https://alqemah-design.github.io/Game/config/monetization.json',
  'https://raw.githubusercontent.com/alqemah-design/Game/claude/kids-brain-games-native-rebuild-rzdrva/docs/config/monetization.json',
];
const MIN_INTERVAL_MS = 6 * 60 * 60 * 1000;
const TIMEOUT_MS = 5000;

export const configUrls = (): string[] => {
  const extra = Constants.expoConfig?.extra as { monetizationConfigUrls?: unknown } | undefined;
  const urls = extra?.monetizationConfigUrls;
  return Array.isArray(urls) && urls.every((u) => typeof u === 'string') ? urls : DEFAULT_URLS;
};

export async function refreshConfig(force = false): Promise<boolean> {
  const { fetchedAt, setConfig } = useMonetization.getState();
  if (!force && Date.now() - fetchedAt < MIN_INTERVAL_MS) return false;
  for (const url of configUrls()) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`${url}?t=${Math.floor(Date.now() / 60000)}`, { signal: ctrl.signal, credentials: 'omit', cache: 'no-store' });
      if (!res.ok) continue;
      const config = parseConfig(await res.json());
      if (config) { setConfig(config, Date.now()); return true; }
    } catch {
      // offline, timeout or bad JSON: try the next URL, then keep the last good config
    } finally {
      clearTimeout(timer);
    }
  }
  return false;
}
