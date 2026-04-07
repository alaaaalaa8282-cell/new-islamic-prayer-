# 📱 تطبيق محمد عبد العظيم الطويل الإسلامي

> تطبيق إسلامي شامل تكريماً لروح والدنا الغالي
> Islamic App — built with React Native, signed APK via GitHub Actions

---

## 🗂️ هيكل المشروع

```
islamic-app/
├── .github/
│   └── workflows/
│       └── android.yml          ← ✅ CI/CD pipeline
├── src/
│   ├── screens/
│   │   ├── PrayerTimesScreen.js ← مواقيت الصلاة
│   │   ├── AzkarScreen.js       ← أذكار الصباح/المساء
│   │   ├── SebhaScreen.js       ← السبحة الرقمية
│   │   ├── QuranScreen.js       ← القرآن الكريم
│   │   └── SettingsScreen.js    ← الإعدادات
│   ├── services/
│   │   └── AlarmService.js      ← الأذان في الخلفية
│   ├── context/
│   │   └── AppContext.js        ← الحالة العامة
│   ├── utils/
│   │   └── dateUtils.js         ← التواريخ والهجري
│   └── constants/
│       └── theme.js             ← الألوان والخطوط
├── android/
│   └── app/
│       └── build.gradle.signing.txt ← إعدادات التوقيع
├── App.js
└── package.json
```

---

## 🚀 الخطوات الكاملة من الصفر

### الخطوة 1 — إنشاء مشروع React Native

```bash
npx react-native@0.73.0 init IslamicApp
cd IslamicApp
```

### الخطوة 2 — نسخ الملفات

انسخ جميع الملفات من هذا المشروع إلى مجلد `IslamicApp` الجديد:
- استبدل `App.js`
- انسخ مجلد `src/` بالكامل
- انسخ مجلد `.github/` بالكامل

### الخطوة 3 — تثبيت المكتبات

```bash
npm install
```

### الخطوة 4 — إنشاء Keystore للتوقيع

نفّذ هذا الأمر **مرة واحدة فقط** واحفظ الملف في مكان آمن:

```bash
keytool -genkeypair \
  -v \
  -keystore my-release-key.keystore \
  -alias my-key-alias \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -dname "CN=محمد عبد العظيم الطويل, OU=Islamic App, O=Personal, L=Cairo, ST=Cairo, C=EG"
```

سيطلب منك كلمة مرور — **احفظها جيداً**، ستحتاجها لاحقاً.

### الخطوة 5 — تحويل Keystore إلى Base64

**على Linux/Mac:**
```bash
base64 -i my-release-key.keystore | tr -d '\n'
```

**على Windows (PowerShell):**
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("my-release-key.keystore"))
```

انسخ الناتج كاملاً.

### الخطوة 6 — رفع المشروع لـ GitHub

```bash
cd IslamicApp
git init
git add .
git commit -m "Initial commit: Islamic App"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/islamic-app.git
git push -u origin main
```

### الخطوة 7 — إضافة GitHub Secrets

1. افتح مستودعك على GitHub
2. اذهب لـ **Settings → Secrets and variables → Actions → New repository secret**
3. أضف هذه الـ Secrets الأربعة:

| اسم الـ Secret | القيمة |
|---|---|
| `KEYSTORE_BASE64` | الـ Base64 الذي نسخته في الخطوة 5 |
| `KEYSTORE_PASSWORD` | كلمة مرور الـ Keystore |
| `KEY_ALIAS` | `my-key-alias` |
| `KEY_PASSWORD` | نفس كلمة مرور الـ Keystore |

### الخطوة 8 — تفعيل الـ Build

بمجرد رفع أي `push` على الـ `main` branch، يبدأ الـ workflow تلقائياً.

**لتشغيله يدوياً:**
1. اذهب لـ **Actions** في GitHub
2. اختر **Build Signed Android APK**
3. اضغط **Run workflow**

### الخطوة 9 — تحميل الـ APK

بعد نجاح الـ Build (5-10 دقائق):
- اذهب لـ **Releases** في مستودعك
- ستجد الـ APK جاهزاً للتحميل باسم `محمد-عبد-العظيم-الطويل-الإسلامي.apk`

---

## ⚙️ إعداد `android/app/build.gradle`

أضف هذا داخل `android { }` في الملف:

```groovy
signingConfigs {
    release {
        storeFile     file(MYAPP_STORE_FILE)
        storePassword MYAPP_STORE_PASSWORD
        keyAlias      MYAPP_KEY_ALIAS
        keyPassword   MYAPP_KEY_PASSWORD
    }
}

buildTypes {
    release {
        signingConfig     signingConfigs.release
        minifyEnabled     true
        shrinkResources   true
        proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
    }
}
```

---

## 📋 المتطلبات

| الأداة | الإصدار |
|---|---|
| Node.js | ≥ 18 |
| Java JDK | 17 |
| React Native | 0.73.0 |
| Android SDK | API 33+ |

---

## 🌟 المميزات

- **مواقيت الصلاة** بـ GPS حقيقي (هيئة المساحة المصرية)
- **تعديل يدوي** للأوقات والتاريخ الهجري
- **أذان مخصص** — رفع ملف MP3/WAV لكل صلاة
- **تذكير "صلّوا"** قبل 10، 15، 30، 60 دقيقة
- **خلفية حقيقية** — Foreground Service للعمل عند قفل الشاشة
- **سبحة رقمية** بـ Haptic Feedback وتتبع المجموعات
- **أذكار الصباح والمساء** مع عدّادات تقدم
- **واجهة Navy & Gold** فاخرة بخطوط عربية

---

## 🤲 إهداء

> هذا التطبيق مهدى لروح والدنا الغالي محمد عبد العظيم الطويل
> رحمه الله وأسكنه فسيح جناته
> اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ
