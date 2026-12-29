import { allPhrases, phraseKey } from '../phrases';
import { spokenText } from '../pronunciation';
import { VOICE_CLIPS } from '../voiceClips';
import { pickVoice } from '../speech';

jest.mock('expo-speech', () => ({}));
jest.mock('expo-audio', () => ({}));
jest.mock('@/data/progressStore', () => ({ useProgress: { getState: () => ({}) } }));

describe('spoken phrases', () => {
  const phrases = allPhrases();

  it('lists every game explanation and the learning content, once each', () => {
    expect(phrases.length).toBeGreaterThan(150);
    expect(new Set(phrases.map(phraseKey)).size).toBe(phrases.length);
    expect(phrases).toContainEqual({ lang: 'ar', text: 'باء' });
    expect(phrases).toContainEqual({ lang: 'en', text: 'cat' });
    expect(phrases.every((p) => p.text.trim().length > 0)).toBe(true);
  });

  it('only keeps clips for phrases that are still spoken', () => {
    const current = new Set(phrases.map(phraseKey));
    const stale = Object.keys(VOICE_CLIPS).filter((k) => !current.has(k));
    expect(stale).toEqual([]);
    const missing = phrases.filter((p) => !(phraseKey(p) in VOICE_CLIPS));
    // Not an error (the phone voice covers them), but worth regenerating the clips.
    if (Object.keys(VOICE_CLIPS).length && missing.length) console.warn(`${missing.length} phrases have no recorded clip yet – run the "Voices" workflow`);
  });

  // Used by the Voices workflow: PHRASES_OUT=phrases.json npx jest src/audio
  it('exports the list for the voice generator', () => {
    const out = process.env.PHRASES_OUT;
    const { writeFileSync } = jest.requireActual<{ writeFileSync: (path: string, data: string) => void }>('fs');
    if (out) writeFileSync(out, JSON.stringify(phrases.map((p) => ({ ...p, say: spokenText(p.lang, p.text) })), null, 1));
  });
});

describe('pronunciation fixes', () => {
  it('adds vowel marks to known words inside sentences, whole words only', () => {
    expect(spokenText('ar', 'اسحب كل شكل بإصبعك وأفلته فوق مكانه المرسوم بخط منقط.'))
      .toBe('اسحب كل شكل بإصبعك وأَفْلِتْهُ فوق مكانه المرسوم بخط مُنَقَّط.');
    expect(spokenText('ar', 'منقطة')).toBe('منقطة');
    expect(spokenText('en', 'drop it')).toBe('drop it');
    expect(spokenText('ar', 'باء')).toBe('بَاء');
  });
});

describe('device voice choice', () => {
  const v = (identifier: string, language: string, quality = 'Default', name = identifier) => ({ identifier, language, quality, name });
  it('prefers an enhanced voice in the main region', () => {
    const voices = [v('a', 'ar-EG'), v('b', 'ar-SA'), v('c', 'ar-SA', 'Enhanced'), v('d', 'en-US')];
    expect(pickVoice(voices, 'ar')).toBe('c');
    expect(pickVoice(voices, 'en')).toBe('d');
  });
  it('falls back to any voice of the language, or none', () => {
    expect(pickVoice([v('x', 'ar_AE')], 'ar')).toBe('x');
    expect(pickVoice([v('x', 'fr-FR')], 'ar')).toBeUndefined();
  });
});
