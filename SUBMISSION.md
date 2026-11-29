# Hackathon submission details

## Project

**The Last Transmission** — a missing address reaches the Night Address Office, an imaginary municipal bureau that once kept the names of streets erased from the map. Tune the receiver to recover its last message, then follow the always-visible route home.

## Links

- Live URL: https://last-transmission-orcin.vercel.app/
- Public source repository: https://github.com/yogesh-37911/last-transmission
- Single-segment missing URL: https://last-transmission-orcin.vercel.app/signal-lost (HTTP 404)
- Nested missing URL: https://last-transmission-orcin.vercel.app/archive/ward-7/missing (HTTP 404)

## Stack

React, TypeScript, Vite, Vercel static hosting with a native custom 404 document.

## AI and assets

See [AI_DISCLOSURE.md](AI_DISCLOSURE.md) and [ASSET_CREDITS.md](ASSET_CREDITS.md). No external media assets are used.

## Verification

Live verification on the Vercel deployment:

| Request | Observed status | Result |
|---|---:|---|
| `/` | 200 | Pass |
| `/signal-lost` | 404 | Pass |
| `/archive/ward-7/missing` | 404 | Pass |
| `/favicon.svg` | 200 | Pass |
| `/favicon.ico` | 200 | Pass |
| Built CSS | 200 | Pass |
| Built JavaScript | 200 | Pass |

Both missing URLs were opened directly; the nested route was reloaded and retained its URL while showing the custom experience. The Home page was opened in a fresh tab. On the live site, **Find the Carrier** locks to 94.7 MHz and reveals the main message; **Reset Dial** returns to scanning; the hidden 101.3 MHz fragment and keyboard arrow tuning also work. Visible focus was checked locally, and the layout was checked at a 360px viewport. A browser console inspection and slow-network audit remain unverified.


