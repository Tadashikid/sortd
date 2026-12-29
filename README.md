# Sortd

A phone-first shared-expense frontend built with React, TypeScript, Vite and Motion.

## Run locally

```bash
npm install
npm run dev
```

## Build and test

```bash
npm test
npm run build
npm run preview
```

## Deploy on Vercel

Import the GitHub repository as a Vite project. Use `npm run build` and the `dist` output directory. The app uses hash routes, so refresh and direct links do not need server-side rewrites.

## Interface

The deep-pine appearance is intentionally dark-only. Navigation is Home, Ask and Profile; group management is accessed from Home. Glass is used only on navigation and sheets; group rows and balances use monochromatic styling and semantic positive/debt colors. The Mono Cut icon is provided as an unmasked SVG and PNG home-screen assets. Ask remains a visual-only prototype.

## Project structure

- `src/domain/` — types, integer-cent accounting, group debt simplification, demo data and local persistence
- `src/components/` — reusable rows, actions, avatars, fields, animated balance panel, tab navigation, dialog and toast
- `src/screens/` — authentication, home, expense flow, scanning, settlements, invitation directory, charts, settings and account
- `src/styles/` — visual tokens, foundations, component and screen styles
- `src/App.tsx` — routing and app shell

The interface is **frontend only**. Google login, password entry, bill scanning, username discovery and recorded payments are local demonstrations. No credentials, photos or real funds are transmitted. Existing Sortd HTML demo state uses the same `sortd.v1` localStorage key. The app runs without a backend. Really shared accounts, receipt OCR and payment integration are future backend tasks.
