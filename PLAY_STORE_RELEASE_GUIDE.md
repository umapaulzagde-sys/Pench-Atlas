# Google Play Store Release Guide — Flora and Grassland (Pench)

This project builds production **Android `.apk`** and **Google Play Store `.aab`** binaries directly via **Capacitor 8 + GitHub Actions** (`com.gomen.grassfieldnotebook`) with zero manual Android Studio setup required.

---

## 1. Automated GitHub Actions Build (`.apk` & `.aab`)

Push to `main` (or trigger **Actions → Build Android APK & Play Store AAB → Run workflow**):

1. **Lockfile-Safe Node 22 + Java 21 (Temurin)** — builds with `npm ci || npm install --legacy-peer-deps`, runs `npm run lint` (`tsc --noEmit`), compiles `dist/`, and verifies zero API keys exist in the client bundle.
2. **Capacitor 8 Sync & Native Hardening (`scripts/configure-android-project.mjs`)** — configures:
   - **Edge-to-Edge WindowInsets Intelligence (`MainActivity.java`)**: Bridges live `WindowInsetsCompat` (`systemBars | displayCutout | ime`) and `3-button` vs. `gesture` nav mode straight into WebView CSS variables (`--safe-top`, `--safe-bottom`, `--safe-left`, `--safe-right`, `--native-ime-bottom`).
   - **Zero-Overlap Bottom Stack**: Stitches App Bottom Nav + Live AdMob Adaptive Banner (`--ad-height`, collapsing to `0px` offline/hidden) flush above Android system keys with `0px` gap.
   - **Google Play Technical Compliance**: `compileSdk = 36`, `targetSdk = 36` (>= 35), `minSdk = 24`, 64-bit + 32-bit ABIs (`arm64-v8a`, `armeabi-v7a`), 16 KB page alignment (`useLegacyPackaging = false`), R8 minification (`proguard-android-optimize.txt` + Capacitor/AdMob keep rules), and minimal permissions (`INTERNET`, `ACCESS_NETWORK_STATE`, `AD_ID`).
3. **Smart Conditional Signing**:
   - **With GitHub Secrets** (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`): outputs **Signed Release `.apk`** + **Signed Play Store `.aab`**.
   - **Without Secrets**: succeeds cleanly with **Debug `.apk`** + **Unsigned Release `.aab`**.

---

## 2. Offline Kore AI Voice Pack & HD Photo Pack Workflows

| Workflow | File | Purpose |
| :--- | :--- | :--- |
| **Build Android APK & Play Store AAB** | `.github/workflows/build-android.yml` | Builds downloadable `.apk` and `.aab` artifacts (enforces Play Store `< 200 MB` budget). |
| **Build & Publish Kore Voice Pack** | `.github/workflows/publish-audio-pack.yml` | Builds **v3 Naturalist Kore** offline voice packs (Marathi first → Hindi next → auto-stops with 0 token waste) with optional fact-locked AI documentary script polish. |
| **Build & Publish HD Photo Pack** | `.github/workflows/publish-photo-pack.yml` | Packages curated botanical field photos into `grass-hd-photos-pack.zip` on GitHub Releases. |
| **Generate Keystore** | `.github/workflows/main.yml` | One-time helper to generate an RSA-2048 `.jks` upload keystore + Base64 secret. |

---

## 3. Google Play Console Submission Checklist

- **Package Name (`applicationId`)**: `com.gomen.grassfieldnotebook`
- **Target API Level**: API 36 (exceeds Google Play's API 35 minimum)
- **Native ABIs & 16 KB Alignment**: `arm64-v8a` & `armeabi-v7a`, `useLegacyPackaging = false`
- **Permissions**: Strictly `INTERNET`, `ACCESS_NETWORK_STATE`, and `com.google.android.gms.permission.AD_ID` (zero unused camera, location, microphone, or external storage permissions)
- **Pre-Built Store Listing Assets**:
  - App Icon: `public/pwa-512x512.png` (`512 × 512`)
  - Adaptive Maskable Icon: `public/pwa-maskable-512x512.png`
  - Feature Graphic: `public/playstore-feature-graphic.png` (`1024 × 500`)
  - Screenshots: `public/screenshots/mobile-home.png`, `public/screenshots/wide-atlas.png`
  - Privacy Policy: `public/privacy-policy.html` (and `public/app-ads.txt` for AdMob verification)

### Manual Play Console Steps
1. Enroll in **Google Play App Signing** and upload your signed `.aab` (`Flora-and-Grassland-Pench-PlayStore-Signed.aab`).
2. Complete **App Content → Data Safety** (declare AdMob Advertising ID for advertising; no user login or personal profile collection).
3. Enter your hosted **Privacy Policy URL**, complete **Content Rating** (IARC), and declare **Government Apps → No** (independent educational botanical field atlas).
