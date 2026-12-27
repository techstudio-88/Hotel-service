# Aurelia OS — Smart QR Menu & Guest Service Software for Hotels

A full SaaS marketing website + live interactive hospitality software suite ready to demo to hotel owners and deploy in one click on **Vercel**.

## Routes (SPA — Vercel Friendly via `vercel.json`)

| URL | View |
| --- | --- |
| `/` | Full SaaS Marketing Landing Page (Hero, How It Works, Services Gallery, Module Launcher, Interactive ROI Calculator, Pricing, Testimonials, FAQ, Book Demo Modal) |
| `/split` or `/demo` | **Live Split Demo** — Guest Smartphone Portal + Kitchen / Housekeeping / Front Desk side-by-side |
| `/guest?room=302` | Mobile-first **Guest QR Portal** (Dining, Towels, Soap, Cleaning, Laundry, Spa, Valet, Smart Room, Folio) |
| `/kitchen` | Dark-mode **Kitchen Display System (KDS)** |
| `/housekeeping` | **Housekeeping & Maintenance Dispatch** + Live DND / MUR Room Status Board |
| `/frontdesk` | **Front Desk, Concierge & Reviews** |
| `/admin` | **Owner Analytics, White-Label Live CMS & Printable QR Studio** |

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
