# Min Svenska Resa

A complete React + Vite + PWA app based on your shared `svenska-tracker.jsx` theme.

## Features

- Same dark gold mobile-friendly look and feel
- Daily task tracker
- Word list by date
- Daily notes
- Streak and study-day counters
- Backup export/import as JSON
- Installable as a PWA on mobile
- Local storage persistence in the browser

## Run locally

```bash
npm install
npm run dev
```

To open on your phone while developing:

```bash
npm run dev -- --host
```

Then open the network URL shown by Vite on your mobile browser.

## Build

```bash
npm run build
npm run preview
```

## Install on mobile

After you deploy the app with HTTPS, open it on your phone and choose **Add to Home Screen** / **Install App** depending on the browser.

## Storage

The app stores data in browser `localStorage` under the key:

```text
svenska-tracker-all
```

That means each device keeps its own data unless you export/import backups manually or add a backend later.
