/**
 * Everything the app says out loud, so it can be recorded once with a natural voice
 * (scripts/generate-voices.mjs) instead of relying on each phone's text-to-speech.
 * Add new spoken content here when a game starts saying something new.
 */
import { ar } from '@/i18n/ar';
import { en } from '@/i18n/en';
import { ARABIC_LETTERS } from '@/domain/content/arabicLetters';
import { ALPHABET, ENGLISH_WORDS } from '@/domain/content/englishWords';
import { PRODUCE } from '@/domain/content/produce';
import { MARKET_ITEMS, WASTE } from '@/domain/games/newGames';

export type Phrase = { lang: 'ar' | 'en'; text: string };

export const phraseKey = (p: Phrase) => `${p.lang}:${p.text}`;

export function allPhrases(): Phrase[] {
  const out: Phrase[] = [];
  const add = (lang: 'ar' | 'en', text: string) => out.push({ lang, text });
  // Bumi the owl's explanation of every game, in both languages.
  for (const g of Object.values(ar.games)) add('ar', g.howTo);
  for (const g of Object.values(en.games)) add('en', g.howTo);
  // Arabic letters: names and first-letter words.
  for (const l of ARABIC_LETTERS) { add('ar', l.name); add('ar', l.word); }
  // English letters (listening game, capital ↔ small) and the word builder's words.
  for (const l of ALPHABET) add('en', l);
  for (const w of ENGLISH_WORDS) add('en', w.word.toLowerCase());
  // Names said by the fruit, market and recycling games (both languages: the app can be in either).
  for (const items of [PRODUCE, MARKET_ITEMS, WASTE]) for (const it of items) { add('ar', it.ar); add('en', it.en); }
  const seen = new Set<string>();
  return out.filter((p) => !seen.has(phraseKey(p)) && (seen.add(phraseKey(p)), true));
}
