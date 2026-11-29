# The Last Transmission

An interactive 404 experience for the haX.baby 404 Hackathon. A missing address reaches the Night Address Office, a fictional after-hours bureau that kept the names of streets that disappeared from the map. Its receiver is still listening—and it can still point you home.

## The experience

On the homepage, a newspaper case file introduces the disappearance of Bellwether Lane before the receiver is revealed. The radio starts off. Turn it on to hear generated shortwave static, then tune to 94.7 MHz and 101.3 MHz to recover two spoken messages. The voice uses the visitor's browser speech engine and available system voice; it is not a prerecorded voice actor. Listening to both messages unlocks an eight-piece photograph puzzle. Reconstruct the photograph to recover an iron key, open the evidence box, then enter both logged frequencies to reveal and inspect the final photograph. The ending starts with flickering lights, then a blackout and synthetic scream. One final button opens a missing route that Vercel returns with HTTP 404 and the custom recovery page. A missing address opens directly on the receiver with a permanent **Return Home** route.

The homepage (`/`) is a working introduction and receiver demo. Unknown paths are served by the same React experience from Vercel's native `404.html` document, retaining the original URL and HTTP 404 response.

## Features

- Original analog receiver illustration made with HTML, CSS, and inline SVG.
- Responsive tuning slider with pointer, touch, and keyboard support.
- Animated newspaper case-file introduction.
- Explicit radio power switch; the tuning dial stays disabled until power is on.
- Generated, frequency-shifting shortwave static and spoken transmissions at 94.7 and 101.3 MHz.
- **Reset Dial** restores the receiver to its starting frequency.
- Live signal meter and frequency readout.
- Two discoverable broadcast fragments; audio begins only after the visitor powers on the receiver.
- A gated, eight-piece photograph puzzle with pointer, touch, and select-two-to-swap controls.
- A persistent evidence inventory and gated iron-key/evidence-box/final-transmission stages.
- A final frequency lock, clickable photograph, timed blackout, and synthesized ending sound.
- Sound toggle, calm-motion setting, and reduced-motion support.
- Investigation progress saved in browser local storage; no account or backend is required.
- Clear missing-path explanation and direct home recovery.
- Reduced-motion support, visible keyboard focus, semantic controls, and live announcement of recovered text.
- No analytics, trackers, external images, or runtime API calls. Static is generated with Web Audio and voice uses browser-native speech synthesis.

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

## Investigation routes

- `/` — newspaper introduction and radio.
- `/puzzle` — opens after both broadcasts are heard.
- `/evidence-room` — opens after the photograph is restored.
- `/final` — opens after the iron key is used on the box.

Progress is saved on the current browser/device. Clearing site data resets the case. The browser's built-in speech voice varies by device; transcripts stay visible. Sound can be disabled with the site sound control.

## Accessibility

The tuning control is a native range input and stays disabled while the receiver is powered down. The signal meter exposes its current value; recovered transmission copy is announced through a polite live region. All actions are keyboard reachable with visible focus. Reduced-motion preferences disable ambient animation. Voice playback depends on speech synthesis support and the voices installed in the visitor's browser or device; the readable transcript remains visible.

## Assets and disclosure

The receiver, marks, controls, and waveform use original CSS, HTML, and inline SVG. The two story photographs are AI-generated images created for this project. No prerecorded audio is used. See [ASSET_CREDITS.md](ASSET_CREDITS.md) and [AI_DISCLOSURE.md](AI_DISCLOSURE.md).

## Screenshot

Capture the deployed homepage and a missing-route view for the final submission. The missing-route view should show the URL label, receiver, recovered message, and the Return Home action.


