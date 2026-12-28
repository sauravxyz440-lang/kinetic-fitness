# Play Store & App Store Publishing Guide

Your **Kinetic Fitness Studio** app is now **both**:
1. An **installable mobile PWA** (live right now on Android & iPhone with zero fees!).
2. **Capacitor + GitHub Actions Store-Ready** for **Google Play Store** (`.apk` / `.aab`) and **Apple App Store** (Xcode / `.ipa`).

> **Recommended First Step:** Because `"Kinetic"` is already used by other fitness apps, lock in your final unique brand name first — then update `appName` and `appId` in `capacitor.config.json` before submitting to the stores.

---

## 1. Install on Any Phone Right Now (Free, No Store Fees)
- **Android (Chrome):** Open your site → tap **`Install App`** (or menu `⋮` → *Add to Home screen / Install app*).
- **iPhone (Safari):** Open your site → tap **Share** (`↑`) → **Add to Home Screen**.

---

## 2. Build Android `.apk` / `.aab` in the Cloud (Zero Local Setup!)
1. Go to your GitHub repo → **Actions** tab → **Build Mobile App (Android / iOS)**.
2. Click **Run workflow** → choose **`android`** → **Run workflow**.
3. Wait ~4–6 minutes → download the **`kinetic-android-debug-apk`** artifact from the completed run!
4. Install the `.apk` on any Android phone to test it as a native app.

### Publishing to Google Play Store ($25 USD one-time)
1. Create an account at [play.google.com/console](https://play.google.com/console) and complete ID verification.
2. Create a new app and enter your Privacy Policy URL:
   `https://sauravxyz440-lang.github.io/kinetic-fitness/privacy.html`
3. Upload a **signed `.aab`** (in Android Studio or via GitHub Actions with your keystore secrets: `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`).
4. Upload app icon (`icons/icon-512.png`), feature graphic (`1024×500`), and phone screenshots.
5. Note: New personal Google Play accounts require a **14-day closed test with at least 12 testers** before production release.

---

## 3. Publishing to Apple App Store ($99 USD / year)
1. Enroll in the [Apple Developer Program](https://developer.apple.com/programs/) and complete ID verification.
2. Run the GitHub Actions workflow with target **`ios`** (uses a cloud `macos-latest` runner to verify & package the Xcode project — no Mac required to initialize!).
3. To sign & upload to App Store Connect, use **Codemagic**, **EAS**, or a **Mac with Xcode** using your Apple Developer certificate + Provisioning Profile.
4. Provide your Privacy Policy URL:
   `https://sauravxyz440-lang.github.io/kinetic-fitness/privacy.html`
5. Fill out App Store screenshots, description, and submit for review. *(Tip: Apple strictly reviews simple web wrappers under Guideline 4.2 — your interactive 3D biomechanics models, offline workout tracker, and timers help demonstrate rich native functionality.)*
