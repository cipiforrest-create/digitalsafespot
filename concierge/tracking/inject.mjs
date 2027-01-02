// Build step: puts the one tracking head on every published HTML page (see lib/tracking-head.mjs).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { injectTracking, trackingConfigFromEnv } from '../../lib/tracking-head.mjs';

const cfg = trackingConfigFromEnv(process.env);
// Google site-verification files and other bare fragments have no <head>; injectTracking leaves them alone.
function* htmlFiles(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(e.name)) yield p;
  }
}
let changed = 0;
for (const file of htmlFiles('public')) {
  const html = readFileSync(file, 'utf8');
  const out = injectTracking(html, cfg);
  if (out !== html) { writeFileSync(file, out); changed++; }
}
console.log(`Tracking head (${cfg.gtmId} via ${cfg.gatewayPath}, Meta ${cfg.pixelId ? 'on' : 'off'}, ${cfg.strict ? 'strict consent' : 'no consent gating'}) on ${changed} pages.`);
