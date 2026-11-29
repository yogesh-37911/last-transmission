# Hackathon submission details

## Project

**The Last Transmission** — a newspaper case file opens a haunted missing-street mystery. Recover two spoken radio transmissions, rebuild an archival photograph, use its key to open a sealed evidence box, and solve the final frequency lock to expose the station's hidden image. A final button sends the visitor to a standalone 404 Not Found page with an HTTP 404 response.

## Links

- Live URL: https://last-transmission-orcin.vercel.app/
- Public source repository: https://github.com/yogesh-37911/last-transmission
- Single-segment missing URL: https://last-transmission-orcin.vercel.app/signal-lost (HTTP 404)
- Nested missing URL: https://last-transmission-orcin.vercel.app/archive/ward-7/missing (HTTP 404)

## Stack

React, TypeScript, Vite, Vercel static hosting with a standalone 404 error document.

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

The current mystery extension has been verified locally in the browser: direct entry to a locked route returned to the station; both transmissions played to completion and unlocked the puzzle; restoring all eight pieces awarded the key; inserting it opened the evidence box; and the final frequency lock revealed the hidden photograph. The ending ran through blackout to its closing signal. The production deployment still needs to be updated and checked after these changes are pushed.


