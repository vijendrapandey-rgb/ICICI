# Nirikshan · Investor 360 — interactive prototype

This is a clickable prototype of the Investor 360 screen for Nirikshan, ICICI Prudential's AML analysis platform. All data is sample data.

- `index.html` is the page: the template, styles and screen logic.
- `runtime.js` is a small renderer that makes the page interactive. It has no other dependencies.
- `assets/` holds the Nirikshan logo.

Open `index.html` in a browser, or serve the folder with GitHub Pages.

## nirikshan-web — Vite + React + TypeScript

`nirikshan-web/` is the production-style front end ported from this prototype: Investor 360, Global Search, Name Screening and Reports, each under `src/features`. All mock data in it is masked (see `nirikshan-web/SANITIZATION.md`). Changes are listed in `nirikshan-web/CHANGELOG.md`.

```bash
cd nirikshan-web
npm install
npm run dev
```
