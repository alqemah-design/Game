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

export const spokenText = (lang: 'ar' | 'en', text: string) => PRONOUNCE[`${lang}:${text}`] ?? text;
