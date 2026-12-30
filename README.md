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
