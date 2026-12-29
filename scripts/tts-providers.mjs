/** Text-to-speech providers used by generate-voices.mjs and voice-samples.mjs. Each returns MP3 bytes. */
export async function google(say, name) {
  const key = process.env.GOOGLE_TTS_API_KEY;
  if (!key) throw new Error('GOOGLE_TTS_API_KEY is not set');
  const body = {
    input: { text: say },
    voice: { languageCode: name.split('-').slice(0, 2).join('-'), name },
    audioConfig: { audioEncoding: 'MP3', ...(process.env.VOICE_RATE ? { speakingRate: Number(process.env.VOICE_RATE) } : {}) },
  };
  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Google TTS ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return Buffer.from((await res.json()).audioContent, 'base64');
}

const xml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export async function azure(say, name) {
  const key = process.env.AZURE_SPEECH_KEY;
  if (!key) throw new Error('AZURE_SPEECH_KEY is not set');
  const region = process.env.AZURE_SPEECH_REGION || 'westeurope';
  const rate = process.env.VOICE_RATE ? `${Math.round((Number(process.env.VOICE_RATE) - 1) * 100)}%` : '0%';
  const ssml = `<speak version="1.0" xml:lang="${name.slice(0, 5)}"><voice name="${name}"><prosody rate="${rate}">${xml(say)}</prosody></voice></speak>`;
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'voice-generator' },
    body: ssml,
  });
  if (!res.ok) throw new Error(`Azure TTS ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return Buffer.from(await res.arrayBuffer());
}

export async function elevenlabs(say, voiceId) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key || !voiceId) throw new Error('ELEVENLABS_API_KEY and ELEVEN_VOICE_ID must be set');
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_64`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'xi-api-key': key },
    body: JSON.stringify({ text: say, model_id: process.env.ELEVEN_MODEL || 'eleven_multilingual_v2' }),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return Buffer.from(await res.arrayBuffer());
}

