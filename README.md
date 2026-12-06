# byTime

See how your remaining time will be spent, and how much of it is truly free.

The app is plain HTML, CSS and JavaScript, with no build step, no accounts and no server.
Your birth date, habits and goals stay in your own browser.

## Run it on your computer

- **App:** double-click `index.html`. Everything works except installing and offline mode. Those two need the https site described below.
- **Tests:** double-click `tests.html`. It should say **All … checks passed**.

## Put it online for free with GitHub Pages

You need git (already installed) and a GitHub account.

1. **Account:** create one at <https://github.com/signup>. Skip this if you already have one.
2. **Repository:** create an empty one at <https://github.com/new>.
   - Name it `bytime` and choose **Public**.
   - Don't add a README, .gitignore or license.
   - Click **Create repository**.
3. **Upload:** run these commands in PowerShell. Replace `YOUR-NAME` with your GitHub username.

   ```powershell
   cd "$HOME\Desktop\New folder"
   git remote add origin https://github.com/YOUR-NAME/bytime.git
   git push -u origin main --tags
   ```

   The first push opens a GitHub sign-in window. Sign in there.
4. **Turn on Pages:** on GitHub, open your repository, then **Settings → Pages**.
   - Under Source, choose **Deploy from a branch**.
   - Choose branch **main** and folder **/ (root)**, then click **Save**.
5. **Open it:** after about a minute the app is live at `https://YOUR-NAME.github.io/bytime/`.

Only the code becomes public. Your data never leaves your device.

## Add it to your iPhone home screen

1. Open `https://YOUR-NAME.github.io/bytime/` in **Safari**.
2. Tap **Share → Add to Home Screen → Add**.
3. Open byTime from the home screen. It runs full screen and works offline after the first load.

The home-screen app keeps its own data, separate from Safari's. To move your data there or to a new phone, use **Settings → Export backup** and then **Import backup**.

## Update the live app

1. Raise `VERSION` in `js/config.js`. This refreshes the offline copy on everyone's phone.
2. Run:

   ```powershell
   git add -A
   git commit -m "What changed"
   git push
   ```

GitHub republishes in about a minute. The app picks up the new version the next time it is opened online.

## Rename the app

- **In the app and the Stories image:** change `APP.NAME` in `js/config.js`.
- **Under the home-screen icon:** also change `name` and `short_name` in `manifest.json`.

## Files

| File | What it does |
|---|---|
| `index.html` | the page |
| `styles.css` | all styles, light and dark |
| `js/config.js` | app name, version and default settings |
| `js/calc.js` | all the time math (pure functions, covered by tests) |
| `js/i18n.js` | English and Russian texts |
| `js/islamic.js` | Surah Al-'Asr, Hijri age, Ramadans left and the verified reminders |
| `js/storage.js` | saving, backups and data upgrades |
| `js/share.js` | the 1080×1920 Stories image (never shows your birth date) |
| `js/ui.js` | screens and interactions |
| `sw.js`, `manifest.json`, `icons/` | offline mode and installing |
| `tests.html` | runs the tests |
