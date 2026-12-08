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

## Before going live

- Check product links for Epsilon 120Ah, Sigma 460Ah and Sigma Duo in `config.ts`
- Set `VITE_CONTACT_ENDPOINT` to where the contact form posts (form, CRM or a Vercel function that mails Super B)
- Analytics: still to decide
