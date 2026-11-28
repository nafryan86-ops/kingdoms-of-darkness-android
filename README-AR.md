# ممالك الظلام ← تطبيق Android (دليل مبسّط للمبتدئين)

## أولاً: ما الذي في الحزمة؟ (تأكّد من وجود الملفات الستة)
الملفات الستة المطلوبة لرفعها إلى GitHub:
1. `index.html` — اللعبة نفسها بكل أنظمتها.
2. `package.json` — قائمة المكتبات (Capacitor 8 وthree.js r128).
3. `capacitor.config.json` — إعداد التطبيق.
4. `prepare.js` — يجهّز مجلد `www` وينسخ مكتبة الرسوم داخله.
5. `icon.png` — أيقونة التطبيق.
6. `splash.png` — شاشة التحميل.

وبالإضافة: `.github/workflows/` (وصفات البناء) و`store/` (نصوص المتجر وسياسة الخصوصية) و`README-AR.md` (هذا الدليل).
> ملفات المجلدات المخفية (التي تبدأ بنقطة) قد لا تظهر في تطبيق «الملفات»، لذلك ستنشئ ملف البناء بنفسك باللصق في الخطوة 5.

## مكتبة الرسوم (three.js r128): لا تحتاج تنزيلها
عند البناء ينزّلها الكمبيوتر السحابي من الحزمة الرسمية `three@0.128.0` وينسخها إلى `www/three.min.js`، فيعمل التطبيق دون إنترنت.
وإن أردت نسخة يدوية: احفظ هذا الرابط باسم `three.min.js` وضعه بجانب `index.html` (يُستخدم بدلاً من التنزيل):
`https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js`
(السكربت يرفض الملف إن كان صغيراً جداً أو صفحة ويب بدل المكتبة، ويعرض رسالة واضحة.)

## الطريقة 1: من الهاتف فقط
1. افتح ملف ZIP بتطبيق «الملفات» واختر «استخراج».
2. أنشئ حساباً مجانياً في github.com (من متصفح الهاتف؛ فعّل «موقع سطح المكتب» إن لزم).
3. اضغط **New repository** ← الاسم `kingdoms-of-darkness` ← **Create repository**.
4. اضغط **uploading an existing file** وارفع الملفات الستة (القائمة أعلاه) ← **Commit changes**.
5. اضغط **Add file ← Create new file**. في خانة الاسم اكتب بالضبط: `.github/workflows/build-android.yml` (الشرطة المائلة تنشئ المجلدات تلقائياً). الصق المحتوى التالي ثم **Commit changes**:

```yaml
name: Build Android APK
on:
  push:
    branches: [main, master]
  workflow_dispatch:
permissions:
  contents: read
jobs:
  apk:
    runs-on: ubuntu-latest
    timeout-minutes: 45
    defaults:
      run:
        shell: bash
    steps:
      - uses: actions/checkout@v4
      - name: Check required files
        run: |
          for f in index.html package.json capacitor.config.json prepare.js icon.png splash.png; do
            test -f "$f" || { echo "MISSING FILE: $f"; exit 1; }
          done
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
      - name: Install packages (Capacitor 8 + three.js r128)
        run: npm install
      - name: Prepare www folder
        run: node prepare.js
      - name: Create Android project (also syncs www)
        run: npx cap add android
      - name: Force landscape orientation
        run: |
          sed -i 's#android:exported="true"#android:exported="true" android:screenOrientation="sensorLandscape"#' android/app/src/main/AndroidManifest.xml
          grep -q 'sensorLandscape' android/app/src/main/AndroidManifest.xml
      - name: Generate app icons and splash
        run: npx --yes @capacitor/assets@3 generate --android
      - name: Build debug APK
        working-directory: android
        run: |
          chmod +x gradlew
          ./gradlew assembleDebug
      - name: Show APK
        run: ls -la android/app/build/outputs/apk/debug/
      - uses: actions/upload-artifact@v4
        with:
          name: kingdoms-of-darkness-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
```

6. يبدأ البناء تلقائياً. افتح تبويب **Actions** ← اضغط على آخر تشغيل ← انتظر 8 إلى 15 دقيقة حتى تظهر ✅.
7. انزل إلى **Artifacts** ← اضغط `kingdoms-of-darkness-apk` ← فك ضغط الملف ← ثبّت `app-debug.apk` (اسمح بالتثبيت من هذا المصدر).
8. إن ظهرت ❌: افتح الخطوة الحمراء، انسخ آخر 30 سطراً وأرسلها لي. وأول خطوة في الوصفة تتحقق من وجود الملفات الستة وتخبرك باسم الملف الناقص.

## الطريقة 2: من كمبيوتر
ثبّت Node.js 22 وJDK 21 وAndroid Studio، ثم في مجلد المشروع:
```
npm install
node prepare.js
npx cap add android
npx @capacitor/assets@3 generate --android
```
ثم أضف `android:screenOrientation="sensorLandscape"` إلى `<activity>` في `android/app/src/main/AndroidManifest.xml`، وافتح المشروع: `npx cap open android` ثم Build ← Build APK(s).

## ما سيحدث في التطبيق
- يعمل دون إنترنت ويحفظ تقدمك في ذاكرة التطبيق (يضيع إن مسحت بيانات التطبيق).
- زر الرجوع في الهاتف يتصرف كزر ← داخل اللعبة. الشاشة أفقية.

## ما اختُبر وما لم يُختبر (بصراحة)
**اختُبر فعلاً:** وجود الملفات الستة؛ صحة JSON وYAML وأوامر الـbash؛ سكربت `prepare.js` (ينجح بمكتبة بحجم حقيقي، ويفشل برسالة واضحة إن غابت أو كانت صفحة ويب)؛ إنشاء `www` ونسخ `index.html` و`three.min.js` والأيقونات؛ تعديل ملف AndroidManifest على نموذج مماثل؛ ولعبة الحزمة نفسها (584 نقرة قوائم، والزعماء الأحد عشر، والحفظ) بلا أخطاء.
**لم يُختبر:** البناء الفعلي لـ APK (بيئتي بلا Android SDK ولا إنترنت)، والتثبيت على هاتف، ورسم المشاهد ثلاثية الأبعاد (المكتبة غير متاحة عندي). قد تحتاج وصفة البناء تعديلاً صغيراً عند أول تشغيل.

## للنشر على Google Play (لاحقاً، بعد تجربة الـ APK)
1. حساب مطوّر Google Play (25 دولاراً مرة واحدة).
2. شغّل مرة واحدة من Actions: **Make signing key** ← نزّل `signing-key-KEEP-SAFE` واحفظه في مكان آمن جداً.
3. من Settings ← Secrets and variables ← Actions أنشئ 4 أسرار بقيم `secrets.txt`: `KEYSTORE_BASE64` و`KEYSTORE_PASSWORD` و`KEY_ALIAS` و`KEY_PASSWORD`.
4. شغّل **Build signed AAB for Google Play** ونزّل `app-release.aab` وارفعه في Play Console.
5. انشر `store/privacy-policy.html` على رابط عام بعد ملء التاريخ وبريدك.
6. غيّر معرّف الحزمة في `capacitor.config.json` قبل أول نشر إن أردت (لا يتغير بعد النشر).
7. قد تطلب Google اختباراً مغلقاً لحسابات المطوّرين الجدد.
