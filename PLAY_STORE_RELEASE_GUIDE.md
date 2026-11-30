# Google Play Store Release Guide — Pench Flora & Grassland Field Atlas

This project is pre-configured for **Google Play Store** submission as a **Trusted Web Activity (TWA)** Android App Bundle (`.aab`) using the official **Pench Tiger Reserve** emblem.

---

## 1. Pre-Built Play Store & Android Assets Included

All required icons, adaptive maskable icons, graphics, screenshots, and compliance endpoints are already generated and wired:

| Asset / Endpoint | Path | Spec |
| :--- | :--- | :--- |
| **Play Store High-Res App Icon** | `/public/pwa-512x512.png` | `512 × 512` opaque PNG24 (Official Pench Tiger Reserve Logo) |
| **Android Adaptive Icon (Maskable)** | `/public/pwa-maskable-512x512.png` & `/public/pwa-maskable-192x192.png` | Safe-zone centered (66% inner mask) — zero edge clipping |
| **Play Store Feature Graphic** | `/public/playstore-feature-graphic.png` | `1024 × 500` opaque PNG24 |
| **Mobile & Tablet Screenshots** | `/public/screenshots/mobile-home.png` & `/public/screenshots/wide-atlas.png` | Narrow (`540 × 960`) & Wide (`1280 × 720`) |
| **Web App Manifest** | `/public/manifest.json` & `/manifest.webmanifest` | Standalone TWA, shortcuts, screenshots, icons |
| **Digital Asset Links** | `/.well-known/assetlinks.json` | Verifies domain ownership for full-screen address-bar-free TWA |
| **Privacy Policy URL** | `/privacy-policy` | Public mobile-responsive HTML Privacy Policy page |
| **Bubblewrap TWA Config** | `/twa-manifest.json` | Package `in.pench.flora.atlas`, version `2.4.0` (`versionCode: 240`) |

---

## 2. Build the Signed Android App Bundle (`.aab`)

### Option A: Using Bubblewrap CLI (Official Google Tool)
1. Install Bubblewrap globally:
   ```bash
   npm install -g @bubblewrap/cli
   ```
2. Build the Android `.aab` directly from the included `twa-manifest.json`:
   ```bash
   bubblewrap update --manifest=https://<YOUR-DEPLOYED-DOMAIN>/manifest.webmanifest
   bubblewrap build
   ```
3. Bubblewrap generates `app-release-bundle.aab` and prints your signing key's **SHA-256 fingerprint**.

### Option B: Using PWABuilder (No Local Android SDK Needed)
1. Visit [https://www.pwabuilder.com](https://www.pwabuilder.com) and enter your live HTTPS app URL.
2. Click **Package for Stores → Android (Google Play)** and confirm package ID `in.pench.flora.atlas`.
3. Download the generated `.aab` + signing key bundle.

---

## 3. Link Google Play App Signing SHA-256 Fingerprint

To remove the browser URL bar so the app launches 100% full-screen like a native Android app:

1. Upload your `.aab` to **Google Play Console → Testing / Production**.
2. Open **Google Play Console → Setup → App Signing** and copy the **SHA-256 certificate fingerprint** (format `AA:BB:CC:...`).
3. Set the environment variable on your deployed server:
   ```bash
   PLAY_STORE_SHA256_FINGERPRINT="AA:BB:CC:..."
   ```
   *(Multiple comma-separated fingerprints are supported for upload + Play App Signing keys.)*
4. Verify live at:
   `https://<YOUR-DEPLOYED-DOMAIN>/.well-known/assetlinks.json`

---

## 4. Google Play Console Store Listing Details

- **App Name**: `Pench Flora & Grassland Field Atlas`
- **Package Name**: `in.pench.flora.atlas`
- **Category**: Education / Books & Reference
- **Privacy Policy URL**: `https://<YOUR-DEPLOYED-DOMAIN>/privacy-policy`
- **App Icon**: Upload `/public/pwa-512x512.png`
- **Feature Graphic**: Upload `/public/playstore-feature-graphic.png`
- **Phone Screenshots**: Upload `/public/screenshots/mobile-home.png` (and additional screenshots from device)
- **Developer Contact**: `govind.mendhe@gmail.com`

---

## 5. Native Mobile Capabilities Built-In

- **Branded Startup Splash Screen**: Displays the official Pench Tiger Reserve emblem while executing real startup tasks (creating `PenchFloraAtlas/` storage folders, hydrating offline database, checking photo cache, initializing language).
- **Dedicated Device App Folder (`PenchFloraAtlas/`)**: Automatically creates `catalog/`, `photos/`, `observations/`, `exports/`, and `translations/` inside persistent Origin Private File System (OPFS) + `navigator.storage.persist()`.
- **Android Hardware Back Button Support**: Navigates cleanly back through species details, categories, and tabs instead of closing the app.
- **Long-Press App Shortcuts**: Quick jump from Android home screen directly to Native Grasses, Forest Trees, or Plant Identification Key.
- **Native Android Share Sheet Backup**: Export workspace backups directly via Android Share or Downloads folder from **Settings**.
