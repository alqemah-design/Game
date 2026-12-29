# الأصوات الطبيعية (صوت ذكاء اصطناعي مسجَّل)

كل ما يقوله التطبيق مسجَّل مرة واحدة بصوت طبيعي، ويُحفظ داخل التطبيق نفسه. يشمل ذلك شرح البومة لكل لعبة، وأسماء الحروف، والكلمات، وأسماء الأشياء.
- يسمع كل الأطفال النطق نفسه على أي جهاز.
- لا يحتاج التطبيق إلى إنترنت ليتكلم.
- لا يعتمد على صوت الجهاز الذي قد يكون رديئاً أو غير موجود.

إذا لم يوجد تسجيل لعبارة ما، يستخدم التطبيق أفضل صوت متوفر في الجهاز.

## المطلوب منك مرة واحدة: مفتاح Google Cloud Text-to-Speech

التكلفة شبه صفر: كل نصوص التطبيق نحو ٤٠٠٠ حرف فقط، وهي داخل الحصة المجانية الشهرية.

1. افتح https://console.cloud.google.com وأنشئ مشروعاً جديداً، باسم مثل `kids-brain-voices`.
2. فعّل الفوترة للمشروع إذا طُلب منك ذلك، فـ Google تشترطها حتى مع الحصة المجانية.
3. من **APIs & Services ← Library** ابحث عن **Cloud Text-to-Speech API** واضغط **Enable**.
4. من **APIs & Services ← Credentials ← Create credentials ← API key** أنشئ المفتاح.
   - ثم اضغط **Edit API key ← API restrictions ← Restrict key**، واختر **Cloud Text-to-Speech API** فقط، واحفظ.
5. في GitHub افتح مستودع **Game ← Settings ← Secrets and variables ← Actions ← New repository secret**:
   - Name: `GOOGLE_TTS_API_KEY`
   - Secret: المفتاح.

لا ترسل المفتاح في المحادثة. ضعه في GitHub فقط.

## (اختياري) مفتاح Microsoft Azure للمقارنة

أصوات Azure السعودية (زارية وحامد) قوية جداً في العربية. للحصول على مفتاحها:

1. افتح https://portal.azure.com ثم **Create a resource**، وابحث عن **Speech** واضغط **Create**.
2. اختر:
   - Region: **West Europe**
   - Pricing tier: **Free F0** (مجانية، وتكفي التطبيق كاملاً)
3. بعد الإنشاء افتح المورد، ثم **Keys and Endpoint**، وانسخ **KEY 1**.
4. ضعه في أسرار GitHub باسم `AZURE_SPEECH_KEY`.

## اختيار الصوت بالأذن

افتح **Actions ← Voices ← Run workflow**، وفعّل خانة **samples** ثم شغّله.
- تُسجَّل نحو ١٠ عبارات صعبة بكل صوت متاح: ٣ أصوات من Google، وصوتان من Azure إذا أضفت مفتاحه.
- تجدها في المستودع داخل `docs/voice-samples`، فاستمع واختر.


افتح **Actions ← Voices ← Run workflow**، أو اطلب من Claude تشغيله. سيقوم بما يلي:
1. يجمع كل العبارات من `src/audio/phrases.ts`.
2. يسجّل الجديد منها فقط.
3. يحذف التسجيلات التي لم تعد مستخدمة.
4. يرفع الملفات إلى المستودع.

بعدها نبني نسخة TestFlight جديدة.

- **الصوت الافتراضي:** `ar-XA-Chirp3-HD-Leda` للعربي و `en-US-Chirp3-HD-Leda` للإنجليزي، وهو صوت أنثوي شاب وواضح.
- **لتغيير الصوت:** اكتب اسم صوت آخر في خانتي `voice_ar` و `voice_en` عند التشغيل، مثل `ar-XA-Chirp3-HD-Aoede` أو `ar-XA-Chirp3-HD-Charon` للصوت الذكوري.
- **لإبطاء النطق:** اكتب سرعة مثل `0.9` في خانة `rate_ar` للعربي أو `rate_en` للإنجليزي (الإنجليزي افتراضياً `0.85` أبطأ قليلاً).
- **لاستخدام Azure:** اكتب `azure` في خانة `provider`، ويكون الصوت الافتراضي `ar-SA-ZariyahNeural`، أو `ar-SA-HamedNeural` للصوت الذكوري.
- **بديل:** يمكن استخدام ElevenLabs بوضع `elevenlabs` في خانة `provider`، مع سرّين هما `ELEVENLABS_API_KEY` و `ELEVEN_VOICE_ID`.

## تصحيح نطق كلمة

إذا نُطقت كلمة خطأ، أضف تشكيلها في `src/audio/pronunciation.ts`، مثلاً `'ar:باء': 'بَاء'`، ثم أعد تشغيل Voices. ستُسجَّل تلك الكلمة فقط من جديد.
