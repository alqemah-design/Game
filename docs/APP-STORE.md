# النشر على App Store والاشتراكات الحقيقية

دليل خطوة بخطوة. ما في الكود جاهز؛ هذه الخطوات تُعمل مرة واحدة من حسابك في Apple.

## ١. سجّل معرّف التطبيق
[developer.apple.com](https://developer.apple.com/account) ← **Certificates, Identifiers & Profiles** ← **Identifiers** ← **+**:
- النوع: **App IDs** ← **App**.
- Description: `Kids Brain Games`.
- Bundle ID: **Explicit** ← `com.alqemah.kidsbrain`.
- Capabilities: تأكد أن **In-App Purchase** مفعّل (يكون مفعّلًا افتراضيًا).

## ٢. أنشئ التطبيق في App Store Connect
[appstoreconnect.apple.com](https://appstoreconnect.apple.com) ← **Apps** ← **+** ← **New App**:
- Platforms: iOS.
- Name: **ألعاب العقل** (إذا كان محجوزًا جرّب «ألعاب العقل للأطفال»).
- Primary Language: Arabic.
- Bundle ID: `com.alqemah.kidsbrain`.
- SKU: `kidsbrain`.

## ٣. الاتفاقيات (شرط لعمل الاشتراكات حتى في التجربة)
**Business** (أو Agreements, Tax, and Banking):
- وقّع **Paid Apps Agreement**.
- أكمل بيانات **الضرائب** و**الحساب البنكي**.
- انتظر حتى تصبح الحالة **Active**.

## ٤. أنشئ الاشتراكات
داخل التطبيق ← **Monetization** ← **Subscriptions**:
1. أنشئ **Subscription Group** باسم `Premium`، وأضف له اسمًا معروضًا بالعربية والإنجليزية.
2. داخل المجموعة أنشئ اشتراكين، **بالمعرّفات نفسها الموجودة في لوحة التحكم**:

| Reference Name | Product ID | المدة |
|---|---|---|
| Monthly | `kidsbrain.premium.monthly` | 1 Month |
| Yearly | `kidsbrain.premium.yearly` | 1 Year |

3. لكل اشتراك:
   - السعر (مثلًا ١٤٫٩٩ و٩٩ ر.س). التطبيق يعرض السعر الحقيقي من المتجر تلقائيًا بعملة كل دولة.
   - Localization بالعربية والإنجليزية: الاسم والوصف.
   - **Review Information**: لقطة لشاشة الاشتراك في التطبيق، وملاحظة: «الشاشة خلف بوابة أبوية: اضغط على قفل أي لعبة مقفلة ← للأهل ← أجب على سؤال الحساب».

> إذا غيّرت معرّفات المنتجات في App Store Connect، غيّرها بنفس الشكل في لوحة التحكم (حقل «معرّف المنتج في المتجر»).

## ٥. مفتاح API للبناء والرفع الآلي
**Users and Access** ← **Integrations** ← **App Store Connect API** ← **Team Keys** ← **+**:
- الاسم: `GitHub builds`.
- الصلاحية: **Admin**. هذه الصلاحية مطلوبة ليُنشئ Xcode شهادة التوقيع تلقائيًا.
- نزّل ملف `AuthKey_XXXXXX.p8`. **يُنزَّل مرة واحدة فقط**، فاحفظه في مكان آمن.
- انسخ **Key ID**، وانسخ **Issuer ID** الظاهر أعلى القائمة.
- **Team ID** تجده في [developer.apple.com/account](https://developer.apple.com/account) ← **Membership details**.

ثم في GitHub: مستودع **Game** ← **Settings** ← **Secrets and variables** ← **Actions** ← **New repository secret**، وأضف:

| الاسم | القيمة |
|---|---|
| `ASC_KEY_ID` | Key ID |
| `ASC_ISSUER_ID` | Issuer ID |
| `ASC_KEY_P8` | محتوى ملف ‎.p8 كاملًا، بما فيه سطرا BEGIN وEND |
| `APPLE_TEAM_ID` | Team ID |

> هذه الأسرار لا تظهر لأحد، حتى في المستودع العام، ولا تُطبع في سجلات البناء.

## ٦. ابنِ وارفع إلى TestFlight
GitHub ← **Actions** ← **iOS build** ← **Run workflow** ← فعّل **Upload to TestFlight** ← **Run**.
- يبني نسخة موقّعة باشتراكات حقيقية (`PURCHASE_MODE=store`)، ويرفعها إلى App Store Connect.
- بعد ١٠–٣٠ دقيقة تظهر في **TestFlight**.
- أضف نفسك في **Internal Testing**، ثم ثبّت تطبيق **TestFlight** على الآيفون.

**تجربة الشراء:** في TestFlight الشراء **تجريبي ولا يُخصم أي مبلغ**، والاشتراك يتجدد بسرعة (الشهر ≈ ٥ دقائق) لتجربة التجديد والانتهاء.

## ٧. قبل الإرسال للمراجعة
- **App Privacy:** اختر **Data Not Collected**. التطبيق لا يجمع أي بيانات، والشراء تتولاه Apple.
- **Age Rating:** أجب على الاستبيان (لا عنف، لا محتوى للبالغين).
  - يمكنك اختيار **Kids Category** (5 and under / 6–8).
  - التطبيق يلبي شروطها: بوابة أبوية قبل الشراء والروابط الخارجية، لا إعلانات، ولا أدوات تحليل.
- **Privacy Policy URL:** رابط `docs/PRIVACY.md` على GitHub، أو رابط GitHub Pages بعد تفعيله.
  - أضف بريد التواصل وتاريخ السريان في الملف أولًا.
- **الصور:** لقطات شاشة للآيفون (6.9″) والآيباد (13″) لأن التطبيق يدعم الآيباد. النصوص الجاهزة في `docs/STORE-LISTING.md`.
- **الاشتراكات:** أرسل الاشتراكين **مع أول نسخة** في نفس المراجعة (من صفحة النسخة ← In-App Purchases and Subscriptions).

## كيف يعمل الشراء في التطبيق
- الطفل لا يرى سعرًا ولا زر شراء. الأهل يصلون لشاشة الاشتراك بعد البوابة الأبوية.
- تعرض الشاشة السعر الحقيقي من المتجر، ونص التجديد التلقائي، ورابطي **شروط الاستخدام** و**سياسة الخصوصية** (شرط Apple).
- **حالة الاشتراك:**
  - يسأل التطبيق المتجر عند كل فتح، فيلتقط التجديد والإلغاء والاسترداد تلقائيًا.
  - «اطلب الشراء» (Ask to Buy) في حسابات الأطفال: يظهر «بانتظار الموافقة»، وتُفتح الألعاب وحدها بعد موافقة ولي الأمر.
  - بدون إنترنت تبقى آخر حالة معروفة.
- **استعادة المشتريات:** زر في شاشة الاشتراك.
- **إدارة الاشتراك وإلغاؤه:** زر في إعدادات الأهل يفتح صفحة الاشتراكات في المتجر.
- **نسخ التجربة:** نسخة أندرويد التجريبية والويب تبقى في «وضع التجربة» (الشراء يفتح دون دفع). نسخة TestFlight والمتجر تستخدم الشراء الحقيقي.
