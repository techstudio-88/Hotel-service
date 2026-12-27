# Aurelia OS — Smart QR Menu & Guest Service Software for Hotels

A full SaaS marketing website + live interactive hospitality software suite ready to demo to hotel owners and deploy in one click on **Vercel**.

## Routes (SPA — Vercel Friendly via `vercel.json`)

| URL | View |
| --- | --- |
| `/` or `/dashboard` | **Aurelia OS Command Center** (Full-screen sidebar app shell with live KPIs, Kitchen & Housekeeping queues, Room Status & Revenue trend) |
| `/guest?room=302` | Full-width responsive **Guest QR Portal** (Dining, Towels, Soap, Cleaning, Laundry, Spa, Valet, Smart Room, Folio — clean standalone view on direct QR scans) |
| `/split` or `/demo` | **Live Sync Workspace** — Full-width Guest Portal + Kitchen / Housekeeping / Front Desk side-by-side (no fake phone frame!) |
| `/kitchen` | Dark-mode **Kitchen Display System (KDS)** |
| `/housekeeping` | **Housekeeping & Maintenance Dispatch** + Live DND / MUR Room Status Board |
| `/frontdesk` | **Front Desk, Concierge & Reviews** |
| `/admin` | **Owner Analytics, White-Label Live CMS & Printable QR Studio** |
| `/website` | Full SaaS Marketing Landing Page (Hero, How It Works, Services Gallery, ROI Calculator, Pricing, FAQ, Book Demo Modal) |

## Deploy to Vercel

1. Push this branch/repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel automatically detects **Vite** using `vercel.json`:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - SPA Rewrites: all routes rewrite cleanly to `/index.html` (zero 404s on refresh!)
   - Immutable caching enabled for `/images/*` and `/assets/*`.
4. Click **Deploy** — your shareable live hotel demo URL is ready!

## Local Development

```bash
npm install
npm run dev
```

Production build check:

```bash
npm run build
```
