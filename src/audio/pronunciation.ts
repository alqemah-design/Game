/**
 * How to say a phrase when the written text is ambiguous (Arabic without vowel marks, short
 * English letters). The key is the text the game shows/speaks; the value is what the voice reads.
 * Used both when recording clips and by the phone's text-to-speech fallback.
 */
export const PRONOUNCE: Record<string, string> = {
  // Letter names with full vowel marks so they are never read as other words.
  'ar:ألِف': 'أَلِف',
  'ar:باء': 'بَاء',
  'ar:تاء': 'تَاء',
  'ar:ثاء': 'ثَاء',
  'ar:حاء': 'حَاء',
  'ar:خاء': 'خَاء',
  'ar:راء': 'رَاء',
  'ar:طاء': 'طَاء',
  'ar:ظاء': 'ظَاء',
  'ar:فاء': 'فَاء',
  'ar:هاء': 'هَاء',
  'ar:ياء': 'يَاء',
};

/**
 * Single Arabic words the voice gets wrong inside longer sentences, with the vowel marks that fix
 * them. Applied to every Arabic phrase (whole words only).
 */
export const ARABIC_WORDS: Record<string, string> = {
  'وأفلته': 'وأَفْلِتْهُ',
  'منقط': 'مُنَقَّط',
};

const fixWords = (text: string) =>
  text.replace(/[\u0621-\u064A\u064B-\u0652]+/g, (w) => ARABIC_WORDS[w] ?? w);

export const spokenText = (lang: 'ar' | 'en', text: string) => {
  const whole = PRONOUNCE[`${lang}:${text}`];
  if (whole) return whole;
  return lang === 'ar' ? fixWords(text) : text;
};
