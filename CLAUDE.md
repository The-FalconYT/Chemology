# Chemology

Bilingual (Arabic RTL / English) chemistry practice site for Egyptian 9th graders: element symbols, valencies, atomic groups, formulas.

## Where things are
- The real site is **`Chemology_Site_updated/`**. Files at the repo root (other than this one and README.md) are leftovers from the first upload.
- Source of truth: `Chemology_Site_updated/tools/src/*` and `tools/build_site.py` (Python stdlib only).
- **Never hand-edit** `ar/`, `en/`, `assets/`, `index.html`, `sitemap.xml` etc.: they are generated. Edit the sources, then rebuild:
  ```bash
  cd Chemology_Site_updated && CHEM_SUPPORT_EMAIL=you@example.com python3 tools/build_site.py
  ```
  The support address comes only from `CHEM_SUPPORT_EMAIL` (set in the shell or the cloud environment's variables); the build stops without it.
- CSS: `tools/src/css/NN-*.css`, loaded on every page in numeric order. JS: `common.js` (all pages), `landing.js`, `auth.js`, app modules in `tools/src/app/NN-*.js`.
- `HANDOFF.md` is the changelog: add an "Update" entry for every change.

## Rules
- Run `node tests/core.test.js` after building (it loads the **built** `assets/js/*.js`); it must stay green.
- `ICON_MAP` (emoji → PNG icon) exists in **both** `common.js` and `build_site.py`; keep them in sync.
- Paths: use `SITE_BASE` / `ASSETS` in JS; `build_site.py` makes `/…` links relative. No hard-coded absolute URLs.
- Every change must work in AR (RTL) and EN, dark and light theme, at phone (390px) and desktop widths, and respect `prefers-reduced-motion`.
- Keep the owner's existing words and icons unless they ask for new copy.
- Landing page styles live in `13-landing.css`, scoped to `body[data-page="landing"]` with `lp-` class names. The old landing rules in `02-`/`12-` are unused but stay until every page is redone.
- Accounts: localStorage + Firestore REST sync (`dharrah_users/g_<uid>`). A failed cloud read must throw, never look like "new user" (it would overwrite saved progress).
