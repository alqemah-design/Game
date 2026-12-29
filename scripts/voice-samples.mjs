#!/usr/bin/env node
/**
 * Records the same hard phrases with several voices, for choosing a voice by ear.
 * Writes docs/voice-samples/<voice>/<n>.mp3 and docs/voice-samples/README.md.
 * Voices of a provider are tried only when its key is set.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { azure, google } from './tts-providers.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'docs/voice-samples');
const PHRASES = [
  'ثَاء', 'ذَال', 'ظَاء', 'غَيْن', 'ضَاد',
  'أرنب', 'ثعلب', 'طائرة ورقية',
  'اسحب كل شكل بإصبعك وأفلته فوق مكانه المرسوم بخط منقط.',
  'العقرب القصير للساعات والطويل للدقائق. كم الساعة؟',
  'Listen to the English letter, then drag it into the box.',
];
const VOICES = [
  ...(process.env.GOOGLE_TTS_API_KEY ? [
    ['google', 'ar-XA-Chirp3-HD-Leda', 'en-US-Chirp3-HD-Leda', 'Google – أنثى (Leda)'],
    ['google', 'ar-XA-Chirp3-HD-Aoede', 'en-US-Chirp3-HD-Aoede', 'Google – أنثى (Aoede)'],
    ['google', 'ar-XA-Chirp3-HD-Charon', 'en-US-Chirp3-HD-Charon', 'Google – ذكر (Charon)'],
  ] : []),
  ...(process.env.AZURE_SPEECH_KEY ? [
    ['azure', 'ar-SA-ZariyahNeural', 'en-US-AnaNeural', 'Azure – زارية (سعودية)'],
    ['azure', 'ar-SA-HamedNeural', 'en-US-GuyNeural', 'Azure – حامد (سعودي)'],
  ] : []),
];
if (!VOICES.length) { console.error('Set GOOGLE_TTS_API_KEY and/or AZURE_SPEECH_KEY'); process.exit(1); }

rmSync(OUT, { recursive: true, force: true });
const synth = { google, azure };
const rows = [];
for (const [provider, ar, en, label] of VOICES) {
  const dir = join(OUT, ar);
  mkdirSync(dir, { recursive: true });
  const links = [];
  for (const [i, text] of PHRASES.entries()) {
    const voice = /[a-z]/i.test(text[0]) ? en : ar;
    try {
      writeFileSync(join(dir, `${i + 1}.mp3`), await synth[provider](text, voice));
      links.push(`[${i + 1}](${ar}/${i + 1}.mp3)`);
    } catch (e) {
      links.push(`${i + 1} ✗`);
      console.error(`${label} ${i + 1}: ${e.message}`);
    }
  }
  rows.push(`| ${label} | ${links.join(' · ')} |`);
  console.log(`✓ ${label}`);
}
writeFileSync(join(OUT, 'README.md'), `# مقارنة الأصوات

اضغط الرقم لتسمع العبارة (في GitHub اضغط **View raw** أو زر التشغيل).

${PHRASES.map((p, i) => `${i + 1}. ${p}`).join('\n')}

| الصوت | العبارات |
|---|---|
${rows.join('\n')}
`);
