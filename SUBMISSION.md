# Hackathon submission details

## Project

**The Last Transmission** — a newspaper case file opens a haunted missing-street story. Power on the receiver, tune through generated static to recover a spoken message, then follow the always-visible route home.

## Links

- Live URL: https://last-transmission-orcin.vercel.app/
- Public source repository: https://github.com/yogesh-37911/last-transmission
- Single-segment missing URL: https://last-transmission-orcin.vercel.app/signal-lost (HTTP 404)
- Nested missing URL: https://last-transmission-orcin.vercel.app/archive/ward-7/missing (HTTP 404)

## Stack

React, TypeScript, Vite, Vercel static hosting with a native custom 404 document.

## AI and assets

See [AI_DISCLOSURE.md](AI_DISCLOSURE.md) and [ASSET_CREDITS.md](ASSET_CREDITS.md). Browser-native speech synthesis provides the voice; static is generated in-browser, so there are no external media assets or API dependencies.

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

The audio release is live at commit `b1d8aa6`. The homepage newspaper, powered-off start, and disabled tuning control were confirmed on the live site. At 94.7 MHz and 101.3 MHz, the live receiver revealed each transcript and displayed the matching incoming-voice state; locally, both messages reached **TRANSMISSION COMPLETE**. The single-segment missing route was also opened live and showed the powered-off receiver with its **Return Home** link.


