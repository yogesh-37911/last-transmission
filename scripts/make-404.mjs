import { writeFile } from 'node:fs/promises';
const destination = new URL('../dist/404.html', import.meta.url);

const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light" />
    <title>404 Not Found</title>
    <style>
      * { box-sizing: border-box; }
      html, body { min-height: 100%; }
      body { margin: 0; display: grid; place-items: center; padding: 24px; background: #f7f7f7; color: #202124; font: 16px/1.6 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      main { width: min(100%, 560px); padding: 36px 0; }
      .eyebrow { margin: 0 0 22px; color: #5f6368; font: 12px/1.4 ui-monospace, SFMono-Regular, Consolas, monospace; letter-spacing: .13em; text-transform: uppercase; }
      h1 { margin: 0; font-size: clamp(76px, 18vw, 112px); font-weight: 600; letter-spacing: -.08em; line-height: .95; }
      h2 { margin: 12px 0 18px; font-size: 23px; font-weight: 500; letter-spacing: -.025em; }
      p { max-width: 440px; margin: 0; color: #5f6368; }
      .rule { height: 1px; margin: 28px 0 18px; background: #dadce0; }
      small { color: #80868b; font: 11px/1.5 ui-monospace, SFMono-Regular, Consolas, monospace; letter-spacing: .08em; }
    </style>
  </head>
  <body>
    <main>
      <p class="eyebrow">Error 404</p>
      <h1>404</h1>
      <h2>Not Found</h2>
      <p>The page you requested could not be found. Check the web address and try again.</p>
      <div class="rule"></div>
      <small>THE REQUESTED RESOURCE DOES NOT EXIST</small>
    </main>
  </body>
</html>`;

await writeFile(destination, page, 'utf8');
console.log('Created standalone dist/404.html for Vercel 404 responses.');

