# Flipit

A high-end split-flap (Solari) flip-board display — clock, countdown, and message modes with an authentic airport-style flutter. Built with **React + TypeScript + Vite**.

The split-flap mechanism is a small, framework-agnostic TypeScript engine (imperative DOM + CSS 3D transforms) that React mounts; the chrome (toolbar, settings, palette and export popovers) is regular React.

## Features

- **Three modes**
  - **Clock** — 12/24-hour, optional seconds, live date caption
  - **Countdown** — count down to a date & time or a quick H/M/S duration, with a custom "finished" label
  - **Message** — multi-line departure-board text (letters, numbers & `. , : ' ! ? - / & @ # % +`)
- **Break reminders** — a recurring nudge ("stand up and move"), **on by default every 45 min** (30/45/60, or switch it off from the bell; the prompt itself links to turning it off) in any mode, with a custom label and an optional active-hours window. When it's time the bell pill flags **Break now** (with your message scrolling beneath it) and pulses, and the dropdown auto-opens (chime + browser notification too): **Take a break** starts a configurable timer (5/10/15 min), dismisses the dropdown and shrinks the pill to a compact break clock, pausing the next-break countdown until it finishes — or **Skip** restarts the interval right away. A quick **pause/resume** button lives in the pill so you can hold the next-break countdown without opening the dropdown, and the pill mirrors the next-break / paused / on-break time on every screen (notifications reach you even when Flipit isn't the active tab, with a graceful chime fallback, and breaks are deferred while a calendar event is running so a nudge never lands mid-meeting)
- **Calendar (today only)** — connect a read-only **secret iCal link** (Google, Outlook, iCloud, Fastmail, self-hosted) to see today's agenda and what's next. The toolbar pill shows the current or upcoming event, and the dropdown lists the day. Break reminders become meeting-aware: a break that would land during an event waits until the event ends, then fires immediately. The link is stored only in your browser, never goes into a share link or embed, and event details (description, location, attendees) are stripped server-side — titles can be hidden too
- **Four display styles** — the **Split-flap** (Solari) board; a **digital LED** 14-segment alphanumeric display (5 colors); a **CRT** display using Vercel's Geist Pixel font (Square / Grid / Line variants + 6 retro color presets, each with a matching backdrop and a GPU-light **CRT effect** — scanlines, chromatic aberration, bloom, flicker and vignette — with an adjustable intensity slider); or a **Dot-matrix** panel — a 5×7 LED matrix with lit/unlit cells (6 color presets, and rounded / square / round cell shapes)
- **Airport flutter** — each split-flap cell clatters through random characters and the board resolves in a left-to-right wave, just like a real Solari board. Editing a message only re-flips the letters that changed.
- **10 color palettes** — Onyx, Slate, Midnight, Forest, Crimson, Synthwave, Amber (dark) + Departures, Paper, Mint (light)
- **6 board fonts** (Google Fonts) across clean, condensed (Oswald, Archivo Narrow) and modern (Orbitron, Bungee) styles
- **Realistic flip animation** — 3D fold with hinge line, highlights and shadows
- **Feedback** — a speech-bubble button opens a one-field form; messages are emailed to the site owner through [Web3Forms](https://web3forms.com). The destination address lives in Web3Forms, not in this repo: set `VITE_WEB3FORMS_KEY` (the access key Web3Forms emails you) in the Vercel project's environment variables and redeploy. Without it the form says feedback isn't set up
- **Export & share**
  - **Shareable link** — the full display state is encoded into a short URL (`#s=…`)
  - **Screensaver link** — the same URL with `&ss=1`: full screen, no cursor, and a slow drift every minute to protect against burn-in. Paste it into a web-page screensaver (WebViewScreenSaver on macOS, Lively Wallpaper on Windows)
  - **Embed widget** — copy-paste `<iframe>` that renders a clean, chrome-free board (the link's `&e=1` flag)
  - **Image** — download the board as a PNG (drawn to canvas, retina resolution)
- **On-screen controls** — each mode's settings live in a bar on the page (no menus to dig through). All controls are hidden by default and reveal on mouse movement, then fade away when idle (kiosk mode); they stay put while you're interacting with them.
- **Premium touches** — fullscreen, optional mechanical tick sound, responsive auto-sizing, settings saved to `localStorage`

## Getting started

Requires Node 18+.

```bash
npm install      # install dependencies
npm run dev      # start the Vite dev server (http://localhost:5173)
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build
```

> Shareable links and embeds require the page to be hosted somewhere (GitHub Pages, Netlify, etc.). The PNG export works anywhere.

### Deploying to GitHub Pages

The build uses a relative base path (`base: "./"` in `vite.config.ts`), so the contents of `dist/` can be served from any sub-path. Build with `npm run build` and publish the `dist/` folder.

## SEO & analytics

The app is tuned for discoverability:

- **Meta tags** in `index.html`: title, description, canonical, Open Graph + Twitter cards, `theme-color`, and `WebApplication` JSON-LD structured data.
- **Social image** `public/og-image.png` (1200×630), plus `public/favicon.svg`, `public/icon-512.png` and `public/site.webmanifest`.
- **Crawling**: `public/robots.txt` and `public/sitemap.xml`.
- **Google Analytics (GA4)**: loaded inline in `index.html` (id `G-Q0SY22CC3C`). The network tag is skipped on `localhost`, so local development isn't tracked.
- **Vercel Speed Insights** (`@vercel/speed-insights`): real-user Core Web Vitals, collected automatically once deployed on Vercel (inert in local dev).

> **Changing the domain:** the canonical URL `https://flipit-tool.vercel.app/` is referenced in `index.html` (canonical, OG, Twitter, JSON-LD), `public/robots.txt`, and `public/sitemap.xml`. Update it in those files if the domain changes.

The social/icon images are generated from `tmp` HTML sources via headless Chrome — re-run only if you want to change the artwork.

## Calendar

Calendar support is the one feature that needs a server: browsers can't fetch a
provider's ICS URL directly (no CORS headers), so `api/calendar.ts` proxies it.

- **It only works on the Vercel deployment.** The static `dist/` build (GitHub
  Pages, `file://`) has no `/api`, and the UI degrades to an explanatory message.
- **Local development:** `npm run dev` serves the function through a small Vite
  middleware (`apiDev()` in `vite.config.ts`), so no `vercel dev` is needed.
- **The ICS URL is a bearer credential.** It's sent in a POST **body** (never a
  query string, which would land in access logs, history and `Referer`), stored
  only in the visitor's `localStorage` under `flipit.cal`, and deliberately kept
  out of `Config` so it can never reach a share link or embed.
- **Security:** the proxy validates *resolved IPs* (not hostname strings) against
  the private/reserved ranges in `api/_lib/ip.ts`, pins the connection to the
  validated address (blocking DNS rebinding), re-validates every redirect hop,
  and enforces size/timeout caps. Rate limiting is in-process per instance.
- **Data minimisation:** parsing happens server-side, so only today's window is
  returned and `DESCRIPTION` / `LOCATION` / `ATTENDEE` / `ORGANIZER` / raw `UID`
  are stripped. Titles are the only content returned, and can be turned off.

Optional environment variables (all have working defaults):

| Variable | Purpose |
| --- | --- |
| `CALENDAR_ID_SALT` | Salt for event id hashes. Keep stable or ids churn between deploys. |
| `CALENDAR_RATE_SALT` | Salt for rate-limit keys, so raw IPs are never held in memory. |
| `CALENDAR_HOST_ALLOWLIST` | Empty by default. Emergency clamp: comma-separated host suffixes. |

> **Freshness caveat:** provider ICS feeds are cached upstream — Google's secret
> address in particular can lag the live calendar by a long way. Scheduled and
> recurring meetings are reliable; an event created minutes ago may not appear
> for a while. The agenda shows when it last updated, and has a manual refresh.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `1` / `2` / `3` | Clock / Countdown / Message |
| `t` | Cycle color palette |
| `s` | Toggle sound |
| `f` | Fullscreen |

## Project structure

```
index.html              Vite entry
vercel.json             Serverless function limits
api/                    Vercel serverless functions (Node) — see "Calendar"
  calendar.ts           POST: validate → rate limit → fetch ICS → parse → JSON
  _lib/ssrf.ts          URL gate, DNS pinning, redirect re-validation, size caps
  _lib/ip.ts            Private/reserved IP ranges (v4 + v6)
  _lib/ics.ts           ical.js parse, VTIMEZONE, bounded recurrence expansion
  _lib/ratelimit.ts     In-process token buckets (salted-hash keys)
  _lib/errors.ts        ProxyError + user-facing copy per error code
src/
  main.tsx              React bootstrap
  App.tsx               State, effects, and chrome orchestration
  index.css             Global styles + CSS variables
  hooks/
    useCalendar.ts      Calendar fetch/refresh lifecycle
  components/
    FlipBoard.tsx       Split-flap board: mounts the engine; runs the render loop
    LedBoard.tsx        Digital LED (14-segment) board
    LedChar.tsx         One 14-segment LED character
    PixelBoard.tsx      CRT display (Geist Pixel font)
    DotMatrixBoard.tsx  Dot-matrix LED panel (5x7)
    CrtOverlay.tsx      CRT scanline/vignette overlay (CRT style)
    Toolbar.tsx         Mode switcher + tool buttons
    ModeControls.tsx    On-screen per-mode controls (clock / countdown / message)
    AppearancePopover.tsx  Combined color palette + board font picker
    AgendaPopover.tsx   Today's agenda / connect / error states
    CalendarPill.tsx    Live "now / next event" label inside the toolbar button
    ExportPopover.tsx   Share link, embed code, PNG download
    Icons.tsx           Inline SVG icons
  lib/
    calendar.ts         Calendar store + pure busy/next-event helpers
    calendar/types.ts   Wire contract shared with api/ (types only)
    flipEngine.ts       Framework-agnostic split-flap engine (Unit + Board)
    segments.ts         14-segment LED geometry + character map
    display.ts          Per-mode rendering (clock / countdown / message strings)
    palettes.ts         The 10 color palettes
    fonts.ts            The board font catalog (Google Fonts)
    config.ts           Types, defaults, URL encode/decode, persistence
    exportImage.ts      Canvas PNG export + share/embed string building
    sound.ts            WebAudio mechanical tick
    chars.ts            Character set + flutter helpers
```

## License

[MIT](LICENSE)
