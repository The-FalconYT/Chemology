# Chemology (كميولوجي) — multi-page site

Static site (no server needed). Upload the **whole folder** (everything except `tools/`, which is optional) to your host
(EdgeOne Pages, Netlify, GitHub Pages, Firebase Hosting…). Keep the folder structure exactly as is.

```
index.html                language gateway (sends visitors to /ar/ or /en/)
ar/  index.html  login/  signup/  app/  settings/  reset/  privacy/  terms/  (each folder holds an index.html; old *.html files are redirect stubs)      Arabic site
en/  same as ar/      English site
assets/css/NN-*.css (10 files, loaded in numeric order)   assets/js/{common,auth,landing,settings,reset}.js
assets/js/app/NN-*.js (13 modules: i18n, curriculum data, state, dashboard, flashcards, formula builder, exams, game, timer, tutorial, boot, input, accessibility)
assets/sounds/*.mp3   assets/img/*   firestore.rules (paste into Firebase)   tests/core.test.js
reset/index.html         forwards Firebase e-mail links to /ar/reset/ or /en/reset/
sitemap.xml  robots.txt  site.webmanifest  404.html
tools/                    build script + editable sources (not needed on the host)
```
Page map: landing (`index.html`) → `signup.html` / `login.html` → `app.html` (dashboard + study + exams + game + study timer).
The language button on every page jumps to the same page in the other language.

## 1. Turn on Google sign-in (one-time, in your Firebase project `m3ml-zra`)
1. Firebase Console → **Authentication** → *Get started* → **Sign-in method** → enable **Google** (pick a support email) → Save.
2. Authentication → **Settings** → **Authorized domains** → add your site domain (e.g. `chemology.edgeone.dev` and any custom domain). `localhost` is there by default.
3. Test on the published https site (Google sign-in does not work when opening the HTML files directly from disk).
If it's not set up yet, the button shows a clear message instead of failing silently.

### Troubleshooting the Google button
If it shows "Google sign-in failed", the message now ends with the technical code in brackets, e.g. `[auth/internal-error]`.
Most common fixes: Authentication → *Get started* was never clicked (`auth/configuration-not-found`), Google provider not enabled
(`auth/operation-not-allowed`), or your domain missing from *Authorized domains* (`auth/unauthorized-domain`). The browser console (F12) also logs the full error.

### Privacy policy / terms and the Google consent screen
Pages: `/en/privacy/`, `/ar/privacy/`, `/en/terms/`, `/ar/terms/` (linked from every footer and from the sign-up/login forms).
In Google Cloud Console → *Google Auth Platform* → **Branding** put the app home page `https://chemology.edgeone.dev/`, the privacy policy
`https://chemology.edgeone.dev/en/privacy/` and the terms `https://chemology.edgeone.dev/en/terms/`. Edit the wording in `tools/legal_content.py`
and change `LEGAL_UPDATED` in `tools/build_site.py`, then rebuild. The contact address is `SUPPORT_EMAIL` in `tools/build_site.py`.
Have a lawyer review the legal text before relying on it.


## 1b. Email + password sign-in, Settings page, password reset (new)
In Firebase Console (project `m3ml-zra`):
1. **Authentication → Sign-in method → Email/Password → Enable** (leave "Email link" off). Without this the login page shows a clear "not enabled yet" message.
2. **Authentication → Templates → Password reset** (and **Email verification**): click the pencil → *Customize action URL* → set
   `https://chemology.edgeone.dev/reset/` → Save. The link in the e-mail then opens our own page (`/ar/reset/` or `/en/reset/`),
   where the student sets a new password. (If you skip this, Firebase's own hosted page is used and still works.) You can also translate the template text there.
3. Authorized domains: your site domain must already be listed (same as for Google).

How accounts work now
- **Sign up**: username + password (as before) — the new optional *Email* field creates a Firebase email account (password ≥ 6). **Log in**: type a username *or* an email.
- Firebase users (Google and email) are stored under the Firestore key `g_<uid>`, so the Firestore rules in §2 need no change. Legacy usernames can no longer start with `g_`.
- **Settings page** (`/{lang}/settings/`, opened from the ☰ menu): change username (asks for the current password first; Google users re-confirm with Google),
  change password (legacy accounts: current password; email accounts: a **verification e-mail with a link and a code** — the student clicks the link or pastes the code in Settings),
  add an email to an old username account (moves it to Firebase Auth), language/theme/sound, log out, reset stats, delete account.
- **Email ownership is verified**: a new email account can't be used until its verification link is clicked (login says so and offers *Resend*). Old username accounts that add an email keep working as before until the link is confirmed in Settings; only then do they move to email sign-in.
- Firebase cannot send a typed 6-digit code without a paid backend (Cloud Functions + an e-mail service), so the e-mailed link/code is used instead.

## 1c. Username accounts now live in Firebase Authentication (new)
- **Sign up / log in with a username** creates / uses a Firebase Authentication account whose e-mail is synthetic: `name@users.chemology.app`
  (names that are not plain a-z / 0-9 / _ / - , e.g. Arabic names, use the SHA-256 of the name instead - see `synthEmail()` in `common.js`).
  Nothing is ever sent to those addresses, so **a forgotten password cannot be recovered**; an account that wants recovery should sign up with a real e-mail instead.
- **Old (pre-Firebase) username accounts were retired**: their documents must be deleted in the Firestore console (every `dharrah_users` document whose id does NOT start with `g_`). The site no longer reads or migrates them; those students simply sign up again.
- All passwords (new accounts and password changes) need 6+ characters.
- **Display name vs login username**: the name shown in the app can be changed freely in Settings. The username typed at sign-up is kept separately (`loginName`, shown read-only as
  "Login username") and never changes - it is what the student types to log in.
- **Recovery email (optional)**: Settings -> Profile -> Recovery email. Firebase mails a confirmation link to the new address (`verifyBeforeUpdateEmail`). Nothing changes until the link is opened;
  then the account becomes a normal e-mail account: **from then on the student logs in with that email, not the username**, and "Forgot password?" works. (Firebase sends reset mails only to the
  account's own e-mail, and publishing username -> real e-mail would expose students' addresses, so this switch is deliberate.) In Firebase -> Authentication -> Templates you can also set the
  *Email address change* action URL to `https://chemology.edgeone.dev/reset/` (same as the other templates) so the link opens our own page.
- Username accounts without a recovery email can change password and delete the account; they cannot reset a forgotten password.
- **Requirements in the Firebase console**: Authentication -> Sign-in method -> Email/Password must be enabled (same as section 1b). Publish the new `firestore.rules`.

## 2. Firestore security rules (IMPORTANT — fixes the 403 PERMISSION_DENIED error)
The Firebase API key in the page is public by design; the **rules** are what protect the data.
1. Firebase Console → **Firestore Database** (create it first if you never did: *Create database*, production mode) → **Rules**.
2. Open `firestore.rules` from this folder, paste its whole content, press **Publish**.
3. Test in the *Rules Playground* (or just sign up on the site and watch the red "could not be saved to the cloud" bar disappear).
What the rules do: Google/e-mail accounts can only read/write **their own** document; every write must have exactly the fields the site sends, with sane limits
(no negative numbers, correct answers can't exceed total answers, …); everything else in the database is closed.
Every account type (Google, e-mail, username) is a Firebase Authentication user, and documents with any other id are closed to everyone. Not yet tested against the live project: use the Rules Playground (simulate get/update on `dharrah_users/g_<uid>` as that uid, and as another uid, which must fail).

## 3. Get indexed by Google / Bing
1. Open https://search.google.com/search-console → **Add property** → *URL prefix* → your site URL → verify (HTML tag or DNS).
2. **Sitemaps** → submit `sitemap.xml`. Then **URL inspection** → paste `/ar/` and `/en/` → *Request indexing*.
3. Bing: https://www.bing.com/webmasters → import from Google Search Console (one click).
4. If you use a custom domain: change `SITE_URL` at the top of `tools/build_site.py`, run `python3 tools/build_site.py`, re-upload.
What's already in place: unique title/description per page, canonical + hreflang (ar/en/x-default), Open Graph + Twitter cards,
JSON-LD (WebSite, WebApplication, FAQPage), sitemap.xml (includes the privacy/terms pages), robots.txt, web manifest, icons, 1200×630 social image, `<html lang/dir>`.
Landing pages are indexable; login/signup are `noindex,follow` and the app pages are `noindex,nofollow` + blocked in robots.txt
(normal practice for pages behind a login).

## Editing
Pages are generated. Edit the files in `tools/src/` (CSS: `css/NN-*.css`, JS: `common.js`/`auth.js`/`landing.js`/`settings.js`/`reset.js` and `app/NN-*.js`,
app markup: `app_body.html`, page texts: the `T` dictionary in `tools/build_site.py`) and run `python3 tools/build_site.py`.
Files in `assets/` and the HTML pages are overwritten by the build.

## Tests
`node tests/core.test.js` (Node 18+, no installs) — checks hashing, escaping, the curriculum data (valencies, Arabic names, duplicates), AR/EN translation parity, spelling helper and that every app module loads.
Run it after every change, then `python3 tools/build_site.py`.

## Deploying
Upload the CONTENTS of this folder (not the .zip, not a parent folder): `index.html` must be at the root of what the host publishes. The site works at a domain root or in any sub-folder (all links are relative / derived from `SITE_BASE`). Afterwards: set `SITE_URL` in `tools/build_site.py` to your real domain and rebuild (`python3 tools/build_site.py`), and add the domain to Firebase Authentication -> Authorized domains. Do not double-click index.html (file://): it needs a web server.

