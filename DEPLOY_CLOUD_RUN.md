# Deploy to Google Cloud Run (Full Offline PWA + ZIP + Backend)

Once you export this project outside Google AI Studio, your `dist/sw.js` service worker controls the root origin directly (with no platform proxy overwriting it), so Chrome **"Install App"** + offline reopening + `.zip` downloads + OPFS + incremental delta updates work cleanly in the field.

## 1. Build & Test Locally in Production Mode
```bash
npm install
npm run build
NODE_ENV=production PORT=8080 npm start
```
Open `http://localhost:8080` in Chrome to verify production mode.

## 2. Deploy Directly to Cloud Run (`gcloud run deploy`)
Run inside the exported project folder:
```bash
gcloud run deploy grass-field-notebook \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --memory 1Gi \
  --timeout 300 \
  --set-env-vars "NODE_ENV=production,GEMINI_API_KEY=YOUR_GEMINI_API_KEY"
```

## 3. Firebase Auth Authorized Domain
After Cloud Run prints your `https://*.run.app` URL:
1. Open Firebase Console -> **Authentication -> Settings -> Authorized domains**.
2. Add your Cloud Run domain so Google Sign-In works smoothly.

## 4. Field Offline Check on Mobile Chrome
1. Open your deployed Cloud Run URL in mobile Chrome while online.
2. Tap **Install App** (or Chrome menu -> **Add to Home screen / Install app**).
3. Tap **ऑफलाईन पॅकेज डाऊनलोड व इन्स्टॉल करा** (or download & import the `.zip` into OPFS).
4. Turn on Airplane Mode, close the app completely, and reopen it from the Home Screen — the app shell (`dist/sw.js`), all 193 species, and all photos open offline.
