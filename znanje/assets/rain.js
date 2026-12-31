// Binary rain for the blog hub and every page without the site bundle (concierge/digit-rain.mjs): black-and-white 0/1 streams that only fall, top to bottom, in three depth
// layers (far digits small and dim, near ones large and bright). Same look as the main site's rain
// (concierge/client/ambient.ts), packaged as a standalone script because these pages do not load the site bundle.
// Font, sizes, speeds and shares must match concierge/client/digits.ts (concierge/tests/flight.test.ts checks them).
// It plays for every visitor (the owner's choice), draws at 30 fps and stops while the tab is hidden.
(() => {
  const canvas = document.createElement('canvas');
  canvas.id = 'matrix-background'; canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  document.body.prepend(canvas); document.body.classList.add('has-rain');
  // Behind everything, whatever the page's own layout: the page colour moves to <html> and the canvas sits right above it.
  const style = document.createElement('style');
  style.textContent = 'html{background:#060607!important}body.has-rain{background:transparent!important}#matrix-background{position:fixed;inset:0;width:100%;height:100%;opacity:.58;z-index:-1;pointer-events:none}body.has-rain>footer,body.has-rain :is(.growthos-proof,.growthos-live,.growthos-modules,.growthos-custom,.growthos-industries,.growthos-final,.brain-definition,.brain-live-demo,.landing-cinematics){background:transparent!important}@media print{#matrix-background{display:none}}';
  document.head.append(style);
  const mobile = innerWidth < 768, LEVELS = 8, BASE = 40, PAD = 14, CELL = BASE + PAD * 2, DIM = .62;
  const atlas = document.createElement('canvas'); atlas.width = CELL * LEVELS; atlas.height = CELL * 2;
  const ax = atlas.getContext('2d');
  ax.textAlign = 'center'; ax.textBaseline = 'middle'; ax.font = `500 ${BASE}px Consolas,"SF Mono",ui-monospace,monospace`;
  for (let ch = 0; ch < 2; ch++) for (let l = 0; l < LEVELS; l++) {
    const t = (l + 1) / LEVELS; ax.save(); ax.shadowColor = `rgba(255,255,255,${.5 * t * DIM})`; ax.shadowBlur = 4 + 8 * t;
    ax.fillStyle = t < .75 ? `rgba(208,208,210,${(.12 + .58 * t) * DIM})` : `rgba(250,250,250,${.85 * t * DIM})`;
    ax.fillText(String(ch), l * CELL + CELL / 2, ch * CELL + CELL / 2); ax.restore();
  }
  const layers = [{ size: mobile ? 11 : 10, speed: 38, light: .45, share: .5 }, { size: mobile ? 16 : 15, speed: 62, light: .7, share: .33 }, { size: mobile ? 24 : 23, speed: 96, light: 1, share: .17 }];
  const MAX = 160, TRAIL = 24;
  const colX = new Float32Array(MAX), colY = new Float32Array(MAX), colLen = new Uint8Array(MAX), colLayer = new Uint8Array(MAX), colJitter = new Float32Array(MAX), bits = new Uint8Array(MAX * TRAIL);
  let W = 0, H = 0, laidW = -1, raf = 0, last = 0, drawn = 0, count = 0, mid = null, vig = null;
  const rand = (a, b) => a + Math.random() * (b - a);
  function spawn(i, anywhere) {
    const step = layers[colLayer[i]].size * 1.15; colLen[i] = (8 + Math.random() * (TRAIL - 8)) | 0; colJitter[i] = rand(.85, 1.2);
    colY[i] = anywhere ? rand(-step * colLen[i], H + step * colLen[i]) : -rand(0, H * .6);
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, mobile ? 1 : 1.25); W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = `${W}px`; canvas.style.height = `${H}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mid = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * .52); mid.addColorStop(0, 'rgba(5,5,6,.35)'); mid.addColorStop(1, 'rgba(5,5,6,0)');
    vig = ctx.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * .95); vig.addColorStop(0, 'rgba(3,3,4,0)'); vig.addColorStop(1, 'rgba(3,3,4,.74)');
    if (W === laidW) return; laidW = W; count = 0;
    layers.forEach((l, li) => {
      const n = Math.min(MAX - count, Math.round(W / (mobile ? 22 : 24) * l.share * 1.6));
      for (let k = 0; k < n; k++) { const i = count++; colLayer[i] = li; colX[i] = (k + rand(.2, .8)) * W / n; spawn(i, true); for (let j = 0; j < TRAIL; j++) bits[i * TRAIL + j] = Math.random() < .5 ? 0 : 1; }
    });
  }
  function tick(now) {
    if (document.hidden) { raf = 0; last = 0; return; }
    raf = requestAnimationFrame(tick);
    if (now - drawn < 29) return; drawn = now;
    const dt = Math.min(.1, last ? (now - last) / 1000 : .033); last = now;
    for (let n = Math.ceil(count * TRAIL * .06); n > 0; n--) { const i = Math.random() * count * TRAIL | 0; bits[i] ^= 1; }
    ctx.fillStyle = '#060607'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < count; i++) {
      const l = layers[colLayer[i]], step = l.size * 1.15, half = l.size * (CELL / BASE) / 2, len = colLen[i];
      colY[i] += l.speed * colJitter[i] * dt; if (colY[i] - len * step > H + half) spawn(i, false);
      for (let j = 0; j < len; j++) {
        const y = colY[i] - j * step; if (y < -half || y > H + half) continue;
        const fade = j === 0 ? 1 : .78 * (1 - j / len), lvl = Math.max(0, Math.min(7, (l.light * fade * 7.9) | 0));
        ctx.drawImage(atlas, lvl * CELL, bits[i * TRAIL + j] * CELL, CELL, CELL, colX[i] - half, y - half, half * 2, half * 2);
      }
    }
    ctx.fillStyle = mid; ctx.fillRect(0, 0, W, H); ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  }
  const start = () => { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  resize(); start();
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', start);
})();
