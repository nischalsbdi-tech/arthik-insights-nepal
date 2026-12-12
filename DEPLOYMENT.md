# Deployment Guide — A Brief to Major Nepal Economy Events

This guide explains how to deploy **A Brief to Major Nepal Economy Events** into a fully running live website on **Vercel** (recommended because `/api/news` runs as a Vercel Serverless Function alongside the Vite React SPA), as well as alternative static hosting options.

---

## 1. Prerequisites

1. A GitHub, GitLab, or Bitbucket account with this repository pushed to it.
2. A free [Vercel](https://vercel.com) account.
3. *(Optional)* A free API key from [NewsData.io](https://newsdata.io).  
   - **Note:** If you do not configure `NEWSDATA_API_KEY`, the app remains 100% functional because `src/services/news.js` automatically falls back to the keyless **GDELT DOC API**.

---

## 2. Project Configuration Already Included

- **`vercel.json`**: Configures Single-Page Application (SPA) rewrites so client routes work while `/api/*` resolves directly to serverless functions:
  ```json
  {
    "rewrites": [
      {
        "source": "/((?!api/).*)",
        "destination": "/index.html"
      }
    ]
  }
  ```
- **`api/news.js`**: Vercel Serverless Function reading `process.env.NEWSDATA_API_KEY` on the server, querying NewsData.io (`country=np`, `category=business`), normalizing article objects, and caching responses for 15 minutes (`Cache-Control: s-maxage=900, stale-while-revalidate=300`).
- **`.env.example`**: Lists `NEWSDATA_API_KEY=` as a server-only environment variable (never prefixed with `VITE_`).

---

## 3. Deploy to Vercel (Dashboard Method)

1. Log in to [vercel.com](https://vercel.com) and click **Add New → Project**.
2. Import your Git repository.
3. Confirm the **Build & Development Settings** (Vercel auto-detects Vite):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Open **Environment Variables** and add:
   - **Key**: `NEWSDATA_API_KEY`
   - **Value**: *Your NewsData.io API key* (leave blank or omit if relying on GDELT fallback)
   - **Environments**: Production, Preview, Development
5. Click **Deploy**.

---

## 4. Deploy to Vercel (CLI Method)

1. Install the Vercel CLI globally:
   ```bash
   npm install -g vercel
   ```
2. Authenticate and link your project:
   ```bash
   vercel login
   vercel link
   ```
3. Add your server-side NewsData key:
   ```bash
   vercel env add NEWSDATA_API_KEY
   ```
4. Deploy to production:
   ```bash
   vercel --prod
   ```

---

## 5. Post-Deployment Verification Checklist

1. **Test `/api/news`**: Visit `https://<your-domain>.vercel.app/api/news` in a browser.
   - If `NEWSDATA_API_KEY` is configured, it returns HTTP `200` with `{ sourceUsed: "newsdata", articles: [...] }`.
   - If `NEWSDATA_API_KEY` is not set, it returns HTTP `503` and the frontend automatically switches to **GDELT DOC API** without breaking.
2. **Verify Live APIs**:
   - Check the **Home** page for the Live NPR Exchange Rate card and Country Info snapshot.
   - Open **People & Economy** and **Education** to verify World Bank and IMF DataMapper series load and cache in `localStorage`.
   - Check the **Footer Data Freshness Panel** to view timestamps for every connected source.
3. **Verify SPA Routing & Theme**:
   - Switch between **English / नेपाली** and **Light / Dark** modes.
   - Test PNG and CSV chart downloads on desktop and mobile viewports.

---

## 6. Alternative Static Hosting (Netlify / GitHub Pages / Cloudflare Pages)

If you host `dist/` on a pure static host without `/api/news`:
1. Run `npm run build` and publish the `dist/` folder.
2. Because `/api/news` is absent on static-only hosts, `src/services/news.js` automatically falls back to the keyless GDELT DOC API (`https://api.gdeltproject.org/...`) and caches articles for 15 minutes in `localStorage`.
3. All World Bank, IMF, ExchangeRate-API, and REST Countries endpoints run directly in the browser with zero backend required.
