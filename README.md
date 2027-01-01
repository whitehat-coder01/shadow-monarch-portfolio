# Shadow Monarch — AI/ML & Data Engineer Portfolio

Interactive personal portfolio for **Harsh Rakesh Jadhav** — combining a Solo Leveling-inspired Hunter System interface with a futuristic AI/ML & Data Engineering showcase.

## Stack
- **React 19** + **Vite 6** + **TypeScript**
- **Tailwind CSS v4**
- **Framer Motion** + **GSAP**
- **Three.js** / **React Three Fiber** (with graceful WebGL fallback)
- **Lucide React** icons

## Quick Start
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Configuration
Copy `.env.example` to `.env` to enable direct contact info and live contact form delivery:
- `VITE_CONTACT_EMAIL` — your real email address for the Contact section
- `VITE_FORMSPREE_ENDPOINT` — your Formspree form URL (e.g., `https://formspree.io/f/xxxxxxxx`)

## Adding New Certificates or Projects
Edit [`src/data/portfolio.ts`](src/data/portfolio.ts):
- Append entries to `CERTIFICATIONS` (and fill in issuing organization / date / verification URL for `AWS Basic Course` and `Databricks Basic Course` once ready).
- Update `PROJECTS` or `SITE_CONFIG.resumeUrl` as new repositories ship.

## Hunter Academy — public demo and local private workspace

The GitHub Pages deployment is a static public demonstration. Its synthetic
fixtures are intentionally fictional, not academic achievements or imported
student records. No API, credentials, sync or upload is available to visitors.

For private owner access on your own computer:
1. Copy `backend/.env.example` to `backend/.env`.
2. Generate a random key locally: `python -c "import secrets; print(secrets.token_urlsafe(32))"`
   Set it as `PORTFOLIO_OWNER_API_KEY` in the backend environment. Never commit it.
3. Install backend requirements: `python -m pip install -r backend/requirements.txt`.
4. From project root run `python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000`.
5. In a separate terminal run `npm ci`, then `npm run dev -- --host 127.0.0.1`.
6. Open the Vite localhost URL, go to Academy, choose **Open Local Private Dashboard**,
   and enter the key to unlock it. Sync and manual import require the same key.
   Return to demo to lock and clear the private view.

Never put credentials or real reports into frontend assets or `VITE_*` values.
All `/api/saarthi/*` endpoints require owner authentication, including reads.
Only configure authorized upstream credentials in the backend.
PDF import provides a review preview rather than automatically persisting scores.
A separately hosted private dashboard is outside this change; do not expose the
local service to the internet.
