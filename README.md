# TypeSnippet

A typing dashboard built on famous code snippets from open-source GitHub
repositories. Pick a snippet and a test duration, type against the clock, and
see your characters-per-minute (CPM) and accuracy. Sign in to save your best
run and climb a shared leaderboard.

## Features

- **Famous snippets** from React, Rust, Go, the Linux kernel, and Vue, each
  linking back to its source on GitHub.
- **Timed tests** — choose 30s / 1m / 2m / 5m. The clock runs as a stopwatch
  and the next snippet loads automatically so you keep typing until time is up.
- **Live stats** — CPM and accuracy update as you type; a report with a
  CPM-over-time chart appears when time runs out.
- **Dark / light mode** toggle (remembered between visits).
- **Accounts + leaderboard** — email/password or Google sign-in (Firebase),
  with each player's personal-best CPM ranked on a shared leaderboard.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
```

The typing test and theme toggle work out of the box. Login and the
leaderboard require Firebase (below); without it, those features show a hint
explaining how to enable them.

## Enabling auth + the leaderboard (Firebase)

1. Create a free project at <https://console.firebase.google.com>.
2. **Authentication → Sign-in method**: enable **Email/Password** and **Google**.
3. **Firestore Database**: create a database (production mode is fine).
4. **Project settings → General → Your apps**: register a Web app and copy its
   config values.
5. Copy `.env.example` to `.env.local` and paste in the values:

   ```bash
   cp .env.example .env.local
   ```

6. Apply the security rules in `firestore.rules` (Firestore → Rules).
7. Restart the dev server (`npm run dev`).

## Project structure

| File | Purpose |
| --- | --- |
| `src/App.jsx` | Dashboard, timer/stopwatch, typing + CPM logic |
| `src/Report.jsx` | Results modal, chart, save status |
| `src/Leaderboard.jsx` | Shared leaderboard view |
| `src/AuthModal.jsx` | Sign in / sign up UI |
| `src/auth.jsx` | Auth context (Firebase Auth) |
|  rc/snippets.js` | Snippet data + GitHub source URLs |
| `src/highlight.js` | Lightweight syntax highlighter |

## Legal

Code snippets are included for educational purposes from their respective
repositories. Follow the source links for each snippet's license.
