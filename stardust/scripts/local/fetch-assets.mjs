// Fetch same-origin static assets (fonts, stylesheets) through a live browser page.
// Usage: node fetch-assets.mjs <pageUrl> <outDir> <url>...   (urls absolute or root-relative)
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const { openBrowser, newLiveContext, gotoLive } = await import(pathToFileURL('stardust/scripts/stardust/browser.mjs').href);
const [pageUrl, outDir, ...urls] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browser = await openBrowser({ mode: 'chrome' });
try {
  const context = await newLiveContext(browser, { viewport: { width: 1440, height: 900 }, stateUrl: pageUrl });
  const page = await context.newPage();
  await gotoLive(page, pageUrl);
  for (const u of urls) {
    const abs = new URL(u, pageUrl).href;
    const b64 = await page.evaluate(async (x) => {
      const r = await fetch(x, { credentials: 'include' });
      if (!r.ok) return { status: r.status };
      const buf = new Uint8Array(await r.arrayBuffer());
      let s = ''; for (let i = 0; i < buf.length; i += 1) s += String.fromCharCode(buf[i]);
      return { status: r.status, data: btoa(s) };
    }, abs);
    if (!b64.data) { console.log(`FAIL ${b64.status} ${abs}`); continue; }
    const name = path.basename(new URL(abs).pathname);
    fs.writeFileSync(path.join(outDir, name), Buffer.from(b64.data, 'base64'));
    console.log(`OK ${b64.status} ${name} ${Buffer.from(b64.data, 'base64').length}`);
  }
} finally { await browser.close(); }
