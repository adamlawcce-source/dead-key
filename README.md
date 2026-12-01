# Dead Key

Dead Key turns a single button into a voice for people who can move only one finger: tap dots and dashes, the phone decodes them into words, predicts the next word, and speaks it aloud. It stitches 1840s Morse code to modern speech synthesis, with an Arabic Morse mode and a learn mode — and two phones can even exchange messages by sound alone, with no internet and no account.

**Kiroween 2026 hackathon entry — category: Frankenstein.**

## What it does

- One-button Morse typing: short press = dot, long press = dash.
- Text prediction from a ranked wordlist (lookup, not a model). *(Slice 2)*
- Speech: reads the message aloud, English or Arabic. *(Slice 2)*
- Arabic Morse (ITU-R M.1677-1) + learn mode. *(Slices 3–4)*
- Two phones by sound (experimental). *(Slice 4)*
- No internet, no account. Core flow works fully offline.

## Live app

[To be added after deployment]

## Demo

[Demo video — to be added, under 3 minutes, public on YouTube.]

## Files

- `spec.md` — one-page spec: one screen, one button, one message area, one prediction row.
- `morse-tables.json` — Latin, digits, punctuation, and the full Arabic Morse table (verified letter by letter, 23 Nov 2026).
- `morse-tables.js` — browser-ready version of the Morse decode tables (derived from `morse-tables.json`).
- `wordlist.md` — prediction wordlists, English + Arabic, ranked by everyday usefulness.
- `index.html` — the app shell.
- `style.css` — dark theme, amber accent, large touch targets.
- `app.js` — core loop: press timing, dot/dash recording, letter commit, word gap.
- `sw.js` — service worker for offline caching.

## How it was built with Kiro

**Slice 1 (1 Dec 2026):** Kiro CLI (Kiroween 2026 session) generated all app code from scratch based on the Phase 0 spec, wireframe, and morse-tables.json assets. The session context included `spec.md`, `wireframe.md`, `test-checklist.md`, and `morse-tables.json`. Kiro implemented the full core loop — press timing (dot < 300 ms, dash ≥ 300 ms), letter commit (700 ms gap), word gap (1500 ms), Slow/Normal/Fast speed scaling, decode from the Morse table, "?" for unknown sequences, live building-line display, button flash feedback, and audio clicks — without any manual code editing. The `.kiro/` directory is committed at the repo root per hackathon rules.

## Status

| Slice | Description | Status |
|-------|-------------|--------|
| Phase 0 | Spec, tables, wordlist, wireframe, Devpost draft, test checklist | Done 23 Nov 2026 |
| Slice 1 | Core loop: button → dot/dash → decode → message display | Done 1 Dec 2026 |
| Slice 2 | Prediction row + speak button | Planned |
| Slice 3 | Arabic mode | Planned |
| Slice 4 | Learn mode + sound link | Planned |

## Running locally

No build step. Open `index.html` in a browser, or:

```bash
npx serve .
# or
python3 -m http.server 8080
```

The service worker requires HTTPS or localhost to register. On localhost it caches all assets for offline use.
