# The Last Transmission

An interactive 404 experience for the haX.baby 404 Hackathon. A missing address reaches the Night Address Office, a fictional after-hours bureau that kept the names of streets that disappeared from the map. Its receiver is still listening—and it can still point you home.

## The experience

The visitor sees the missing path in the station ledger, then tunes a silent visual receiver toward the only carrier that remains. They can search manually with the dial or use **Find the Carrier** to lock directly to 94.7 MHz. A second fragment waits at 101.3 MHz. A permanent **Return Home** link provides a direct recovery route without relying on browser history.

The homepage (`/`) is a working introduction and receiver demo. Unknown paths are served by the same React experience from Vercel's native `404.html` document, retaining the original URL and HTTP 404 response.

## Features

- Original analog receiver illustration made with HTML, CSS, and inline SVG.
- Responsive tuning slider with pointer, touch, and keyboard support.
- Working **Find the Carrier** and **Reset Dial** controls.
- Live signal meter and frequency readout.
- Two discoverable broadcast fragments; no audio or autoplay.
- Clear missing-path explanation and direct home recovery.
- Reduced-motion support, visible keyboard focus, semantic controls, and live announcement of recovered text.
- No analytics, trackers, external images, or runtime API calls.

## Technology

- React and TypeScript
- Vite
- Native Vercel static hosting and custom 404 document
- No runtime or UI component libraries

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open the local address printed by Vite. To make a production build:

```bash
npm run build
npm run preview
```

`npm run build` also runs the TypeScript type check before producing the production files.

The build copies the compiled homepage to `dist/404.html`. Vercel serves that file for unmatched document paths with a genuine 404 status. The project intentionally has no catch-all rewrite.

## Deploy to Vercel

The project is configured in `vercel.json` to use Vite, `npm run build`, and `dist`. Connect the GitHub repository `yogesh-37911/last-transmission` to Vercel and deploy the `main` branch. No environment variables are needed.

Do not add an SPA rewrite to `/index.html`: that would turn unknown routes into HTTP 200 responses. Verify the deployed host with:

```bash
curl -sS -o NUL -w "%{http_code}\n" https://YOUR-DOMAIN/
curl -sS -o NUL -w "%{http_code}\n" https://YOUR-DOMAIN/signal-lost
curl -sS -o NUL -w "%{http_code}\n" https://YOUR-DOMAIN/archive/ward-7/missing
```

Expected responses are `200`, `404`, and `404`. Also open both missing URLs directly in a fresh tab and confirm the custom receiver loads while the address bar keeps the requested path.

## Accessibility

The tuning control is a native range input. The signal meter exposes its current value; recovered transmission copy is announced through a polite live region. All actions are keyboard reachable with visible focus. Reduced-motion preferences disable ambient animation. The interface is silent and does not depend on animation to communicate status.

## Assets and disclosure

All artwork, marks, waveform bars, and receiver details are original CSS, HTML, or inline SVG created for this project. There are no external image, icon, font, or audio assets. See [ASSET_CREDITS.md](ASSET_CREDITS.md) and [AI_DISCLOSURE.md](AI_DISCLOSURE.md).

## Screenshot

Capture the deployed homepage and a missing-route view for the final submission. The missing-route view should show the URL label, receiver, recovered message, and the Return Home action.


