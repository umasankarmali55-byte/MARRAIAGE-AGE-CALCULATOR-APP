# Husband & Wife Marriage Age Calculator — Improved Edition

A fast, romantic, privacy-first **Progressive Web App (PWA)** to calculate the marriage ages of both husband and wife, age difference, marriage duration, and anniversary countdown.

All calculations run **100% locally in your browser** — no login, no server database, and full offline support.

## Features

- **Method A — Current Age + Known Marriage Age (Two-Way)**
  - Husband's marriage age known → calculate wife's estimated marriage age.
  - Wife's marriage age known → calculate husband's estimated marriage age.
  - Optional months support & instant **Swap** button.
- **Method B — Date of Birth + Marriage Date (Exact)**
  - Leap-year-aware calendar math in **years, months, days, and total days**.
  - **Indian date format (DD-MM-YYYY)** previews and validation.
  - Exact weekday of birth/marriage and **next anniversary countdown**.
- **Method C — Marriage Year + Current Ages (or Eldest Child)**
  - Estimate marriage ages from marriage year or eldest child's birth year / age.
  - Clearly distinguishes approximate estimates from exact date calculations.
- **Standalone Age Calculator**
  - Birth year, optional month, optional day, with **Lock Reference Date** toggle.
- **Result Dashboard**
  - Visual comparison bars, Life & Marriage Timeline, copy, mobile share, download report (`.txt`), print report, and local saved history (`localStorage`).
- **Bilingual Support**
  - Switch instantly between **English** and **ଓଡ଼ିଆ (Odia)**.
- **Offline PWA**
  - Installable on Android Chrome and Windows Edge via `manifest.webmanifest` and `sw.js`.

## Local Testing

Run the automated calculation test suite:

```bash
node --test tests/calculator.test.mjs
```

Serve locally with any static server (required for Service Worker & ES modules):

```bash
npx serve .
```

## Deploy to Cloudflare Workers (Recommended)

This project includes `wrangler.jsonc` configured for Cloudflare Workers Static Assets.

1. Log in to Cloudflare:
   ```bash
   npx wrangler login
   ```
2. Deploy:
   ```bash
   npx wrangler deploy
   ```

## Deploy to Cloudflare Pages

1. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Choose **Upload assets** (or connect your Git repository).
3. Set **Build command** to *(empty)* and **Build output directory** to `.` (project root).
4. Click **Deploy site**.

Alternatively, via CLI:

```bash
npx wrangler pages deploy . --project-name=husband-wife-marriage-age-calculator
```
