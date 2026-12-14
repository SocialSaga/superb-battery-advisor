# Super B Battery Advisor

Step-by-step configurator that advises an Epsilon or Sigma battery based on vehicle, travel style, appliances on board and charging.

The numbers and rules come from the sheet "Super B battery configurator - basis". Change them there first, then in `src/data/config.ts`.

## Structure

- `src/data/config.ts`: assumptions, appliances, vehicles, batteries, product links, advice ladder
- `src/lib/calc.ts`: the calculation (daily use, charging, needed capacity, peak current, advice, close call)
- `src/lib/calc.test.ts`: the test profiles from the sheet; `npm test` must stay green
- `src/i18n/en.ts`: all copy. German and Dutch get a file with the same keys
- `src/App.tsx`, `src/index.css`: interface

## Commands

- `npm run dev`: local development
- `npm test` (or `npx vitest run`): check the calculation against the sheet
- `npm run build`: production build for Vercel (`dist/`)
- `npx vite build --mode single`: one self-contained HTML file for previews (`dist-single/`)

## Deploy (Vercel)

Static Vite site, no server or environment variables needed.

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Every push to `main` deploys to production; other branches get a preview URL.

## Before going live

- Super B to approve the calculation values and sources in `config.ts`
- Confirm info@super-b.com as contact address
- Epsilon 12V120Ah has no product page yet; the link points to the Epsilon range page
- Sigma 460Ah and Sigma Duo are still "Coming soon" on super-b.com
- Analytics: still to decide (Vercel Web Analytics works without cookies)
- Custom domain (e.g. advisor.super-b.com): add it in Vercel, Super B adds the DNS record
