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

The Wallet-inspired Graphite appearance is intentionally dark-only. Home, Groups, Ask and Profile use a floating glass navigation bar; the main balance and lists remain opaque. Monetary statuses have separate semantic colors. The Mono Cut icon is provided as an unmasked SVG and PNG home-screen assets. Ask remains a visual-only prototype.

Interface symbols are [Ionicons](https://ionic.io/ionicons), MIT licensed and bundled locally. The UI follows iOS-inspired layout conventions without redistributing Apple SF Symbols.

## Project structure

- `src/domain/` — types, integer-cent accounting, group debt simplification, demo data and local persistence
- `src/components/` — reusable rows, actions, avatars, fields, animated balance panel, tab navigation, dialog and toast
- `src/screens/` — authentication, home, expense flow, scanning, settlements, invitation directory, charts, settings and account
- `src/styles/` — visual tokens, foundations, component and screen styles
- `src/App.tsx` — routing and app shell

The interface is **frontend only**. Google login, password entry, bill scanning, username discovery and recorded payments are local demonstrations. No credentials, photos or real funds are transmitted. Existing Sortd HTML demo state uses the same `sortd.v1` localStorage key. The app runs without a backend. Really shared accounts, receipt OCR and payment integration are future backend tasks.
