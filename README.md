# A Brief to Major Nepal Economy Events

An educational, mobile-first single-page web application explaining major events, policy shifts, demographics, education trends, and macroeconomic news in Nepal for students, researchers, and general readers.

## Features

- **Nepal Flag Theme (Light & Dark Mode)**: Crimson (`#DC143C`), Deep Blue (`#003893`), Gold (`#F2B705`), White, and neutral grays, with decorative double-pennon geometry and an inline SVG Himalaya silhouette.
- **11 Interactive Sections**:
  1. **Home**: Nepal Flag Hero, REST Countries Nepal snapshot, Live NPR Exchange Rate & 6-currency converter, Key KPIs, 5 newest Economy News headlines, "Did You Know?" carousel, and quick links.
  2. **Timeline**: Filterable horizontal timeline with Gregorian + Bikram Sambat (BS) dates, search, category/year filters, expanded event briefs, and before/after comparison sliders.
  3. **Charts**: Event-marked line/area switcher, trade balance bar chart, structural composition donuts, illustrative remittance Sankey flow, and What-If remittance shock slider.
  4. **People & Economy**: World Bank population, labor force, unemployment, employment by sector (stacked area), IMF GDP growth & debt forecasts (dashed forecast line), remittance gauge & Sankey, poverty trend & provincial choropleth, and interactive "Typical Household" sliders.
  5. **Education**: Adult literacy progress ring & trend, primary-to-tertiary enrollment funnel, 6-country South Asia regional comparison (`NPL`, `IND`, `BGD`, `BTN`, `LKA`, `PAK`), scatter plot vs. GDP growth, provincial education map, and fact carousel.
  6. **News**: `/api/news` (NewsData.io) with automatic no-key GDELT DOC API fallback, topic/source/date/keyword filters, 15-minute auto-refresh, and automatic matching to related timeline events.
  7. **Map**: 7-province Nepal choropleth with India & China border crossing trade gateways.
  8. **Compare**: Side-by-side comparison of any two events or any two years.
  9. **Quiz**: 10-question educational quiz with explanations, sources, and personal best score tracking.
  10. **Story**: Decade-by-decade narrative from the 1990s currency peg to 2026 LDC graduation.
  11. **About**: Official verification links, data limitations, event directory, and full bilingual glossary.
- **Bilingual (English / नेपाली)** & **PNG / CSV Exports** on every chart.

## Data Sources and Limitations

1. **Free Public APIs Used**:
   - **World Bank Open Data API v2** (24h `localStorage` cache)
   - **IMF DataMapper API** (24h `localStorage` cache)
   - **ExchangeRate-API (`open.er-api.com`)** (1h `localStorage` cache)
   - **REST Countries API** (24h `localStorage` cache)
   - **NewsData.io** via `/api/news` serverless route with automatic **GDELT DOC API** fallback (15m `localStorage` cache)
2. **Reporting Lag**: Annual macroeconomic, poverty, literacy, and enrollment indicators lag by one or more years. The UI explicitly displays `Latest available year: XXXX` and never labels annual data as "live".
3. **Null Handling**: Missing intermediate survey years (such as national poverty headcount or adult literacy) are skipped rather than plotted as zero.
4. **Illustrative Models vs. Official Figures**: The remittance Sankey diagram, Typical Household income sliders, What-If remittance simulator, population pyramid, and provincial sample fallbacks are illustrative educational tools and are not official national accounts.
5. **Offline Fallback**: Whenever an external API is unavailable, the app uses cached `localStorage` entries or bundled sample data with a visible `"Using sample data"` badge.

## Setup & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (optional for local dev; News automatically falls back to GDELT if `NEWSDATA_API_KEY` is unset):
   ```bash
   cp .env.example .env
   ```
   Set `NEWSDATA_API_KEY=` in `.env` if you want NewsData.io enabled when deploying or running serverless functions.
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Deploying to Vercel

See `DEPLOYMENT.md` for complete step-by-step instructions on deploying to Vercel, configuring `NEWSDATA_API_KEY`, and verifying `/api/news` and SPA rewrites.
