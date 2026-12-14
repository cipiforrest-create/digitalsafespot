import { getHomeCopy, getDirections, scoreScope } from "./home-copy.mjs";
import { auditText, localAudit } from "./audit-copy.mjs";
const language = document.documentElement.lang.toLowerCase().split("-")[0];
const locale = ["en", "de"].includes(language) ? language : "bs";
const copy = getHomeCopy(locale);
import { b as ue, c as pe } from "./chunk-RYPBPKX3.js";
function ke(t, o) {
  let e = t.getContext("2d");
  if (!e) return;
  let r = t.width, n = r / 2;
  e.clearRect(0, 0, r, r);
  let l = e.createConicGradient(-Math.PI / 2, n, n);
  for (let [p, f] of [[0, "#fafaf7"], [0.14, "#969ca0"], [0.28, "#ebeeeb"], [0.43, "#767b7e"], [0.58, "#fcfcf7"], [0.76, "#9a9d9c"], [0.9, "#e9edec"], [1, "#fefefe"]]) l.addColorStop(p, f);
  let c = -Math.PI / 2, i = n * 0.82, s = n * 0.2;
  function h(p, f, v, y = c + Math.PI * 2, m = n) {
    e.beginPath(), e.arc(n, m, p, c, y), e.strokeStyle = v, e.lineWidth = f, e.stroke();
  }
  h(i, s + 4, "#090a0a", c + Math.PI * 2, n + 5), h(i, s + 2, "#788080"), h(i, s, "#3b3e40"), o > 0 && h(i, s, l, c + Math.PI * 2 * o / 100), h(i - s / 2, 1.7, "#17191a"), h(i + s / 2, 1.6, "#c7cbcb");
  for (let p = 0; p < 60; p++) {
    let f = c + p * Math.PI / 30, v = p % 5 === 0, y = i - s / 2 - 8;
    e.beginPath(), e.moveTo(n + Math.cos(f) * y, n + Math.sin(f) * y), e.lineTo(n + Math.cos(f) * (y - (v ? 6 : 2)), n + Math.sin(f) * (y - (v ? 6 : 2))), e.lineWidth = v ? 1.8 : 1, e.strokeStyle = v ? "#828687" : "#454849", e.stroke();
  }
}
function Ee(t) {
  let o = document.createElement("div");
  o.className = "dial measured";
  let e = document.createElement("canvas");
  e.width = 400, e.height = 400, e.setAttribute("aria-hidden", "true");
  let r = document.createElement("div");
  r.className = "dial-value";
  let n = document.createElement("b");
  n.textContent = String(t);
  let l = document.createElement("small");
  return l.textContent = "/ 100", r.append(n, l), o.append(e, r), ke(e, t), o;
}
function Se(t) {
  let painted = false;
  let o = t.querySelector("canvas"), e = t.querySelector("b"), r = matchMedia("(prefers-reduced-motion: reduce)"), n = 72, l = null, c = 0, i = 0, s = 1, h = null;
  function p(m) {
    n = Math.min(100, Math.max(0, m));
    let E = Math.round(n);
    if (t.getAttribute("aria-valuenow") === String(E) && painted) return;
    painted = true;
    e.textContent = String(E), t.setAttribute("aria-valuenow", String(E)), ke(o, E);
  }
  function f() {
    let m = t.getBoundingClientRect();
    c = m.left + scrollX + m.width / 2, i = m.top + scrollY + m.height / 2, s = m.width / 2, l = null;
  }
  function v(m) {
    if (m.pointerType !== "mouse" && h !== m.pointerId) return;
    let E = (m.pageX - c) / s, M = (m.pageY - i) / s;
    if (Math.hypot(E, M) < 0.22) {
      l = null;
      return;
    }
    let A = Math.atan2(M, E);
    if (l !== null) {
      let x = Math.atan2(Math.sin(A - l), Math.cos(A - l));
      p(n + x * 100 / (2 * Math.PI));
    }
    l = A, r.matches || (o.style.transform = "perspective(440px) rotateX(" + -M * 9 + "deg) rotateY(" + E * 9 + "deg)");
  }
  function y() {
    h = null, l = null, o.style.removeProperty("transform");
  }
  t.addEventListener("pointerenter", (m) => {
    f(), v(m);
  }), t.addEventListener("pointerdown", (m) => {
    m.pointerType !== "mouse" && (h = m.pointerId, f(), t.setPointerCapture(m.pointerId), v(m));
  }), t.addEventListener("pointermove", v), t.addEventListener("pointerleave", () => {
    h === null && y();
  }), t.addEventListener("pointerup", y), t.addEventListener("pointercancel", y), t.addEventListener("keydown", (m) => {
    let E = { ArrowRight: n + 1, ArrowUp: n + 1, ArrowLeft: n - 1, ArrowDown: n - 1, Home: 0, End: 100 };
    m.key in E && (m.preventDefault(), p(E[m.key]));
  }), p(n);
}
const directions = getDirections(locale, document.querySelector("#dx-home"));
function d(t) {
  let o = document.querySelector(t);
  if (!o) throw new Error(`Missing element: ${t}`);
  return o;
}
function k(t, o, e = "") {
  let r = document.createElement(t);
  return r.textContent = o, r.className = e, r;
}
async function I(t, o, e) {
  let r = await fetch(t, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "Accept-Language": locale }, body: JSON.stringify(o), signal: e ? AbortSignal.any([e, AbortSignal.timeout(45e3)]) : AbortSignal.timeout(45e3) });
  if (!r.ok) {
    let n = await r.json().catch(() => ({}));
    throw new Error(n.message || "Zahtjev nije završen. Pokušajte ponovo.");
  }
  return r;
}
async function X(t, o) {
  let e = t.getReader(), r = new TextDecoder(), n = "";
  async function l(c) {
    let i = c.split(/\r?\n/), s = i.find((p) => p.startsWith("event:"))?.slice(6).trim() || "message", h = i.filter((p) => p.startsWith("data:")).map((p) => p.slice(5).trimStart()).join(`
`);
    !h || h === "[DONE]" || await o(s, JSON.parse(h));
  }
  try {
    for (; ; ) {
      let { done: c, value: i } = await e.read();
      if (n += i ? r.decode(i, { stream: true }) : r.decode(), n.length > 1e6) throw new Error("Stream frame too large");
      let s;
      for (; s = /\r?\n\r?\n/.exec(n); ) {
        let h = n.slice(0, s.index);
        n = n.slice(s.index + s[0].length), await l(h);
      }
      if (c) {
        n.trim() && await l(n);
        break;
      }
    }
  } finally {
    await e.cancel().catch(() => {
    }), e.releaseLock();
  }
}
var We = { good: 1, warning: 0.5, critical: 0 };
function je(t) {
  let o = t.filter((c) => c.severity !== "info" && c.weight > 0), e = o.reduce((c, i) => c + i.weight, 0), r = o.reduce((c, i) => c + i.weight * We[i.severity], 0), n = e ? Math.round(r / e * 100) : 0, l = (c) => o.filter((i) => i.severity === c).length;
  return { score: n, band: n >= 80 ? "good" : n >= 50 ? "warning" : "critical", good: l("good"), warning: l("warning"), critical: l("critical"), scored: o.length };
}
function Le(t, o = 5) {
  return t.filter((e) => e.severity === "critical" || e.severity === "warning").sort((e, r) => (e.severity === r.severity ? 0 : e.severity === "critical" ? -1 : 1) || r.weight - e.weight).slice(0, o);
}
async function Me(t, o, e) {
  let { signal: r, onOpen: n, onDelta: l, onAction: c, onSolution: i, onActionCard: s, onExecutionStatus: h } = o, p = await I("/api/concierge/chat", { v: 2, context: t, ...e ? { actionCommand: e } : {} }, r);
  if (!p.body) throw new Error("Veza je prekinuta. Pokušajte ponovo.");
  n?.(), await X(p.body, async (f, v) => {
    if (!r.aborted) switch (f) {
      case "delta": {
        let y = v.text;
        if (typeof y != "string") throw new Error("Odgovor nije ispravan. Pokušajte ponovo.");
        l(y);
        break;
      }
      case "action":
        await c(v);
        break;
      case "build_solution":
        i(v);
        break;
      case "action_card":
        s?.(v);
        break;
      case "execution_status":
        h?.(v);
        break;
      case "error":
        throw new Error(v.message || "Veza je prekinuta. Pokušajte ponovo.");
    }
  });
}
var Te = [[[0.385, 0.285, "left"], [0.607, 0.28, "right"], [0.61, 0.76, "right"], [0.385, 0.77, "left"]], [[0.678, 0.31, "right"], [0.458, 0.31, "left"], [0.462, 0.625, "left"], [0.664, 0.62, "right"]], [[0.357, 0.43, "below"], [0.253, 0.59, "below"], [0.324, 0.8, "below"], [0.787, 0.8, "below"], [0.843, 0.595, "below"], [0.732, 0.435, "below"]]];
var Ce = [[[0, 0.29], [1, 0.29], [1, 0.69], [0, 0.69]], [[1, 0.32], [0, 0.32], [0, 0.7], [1, 0.7]], [[0, 0.29], [0, 0.53], [0, 0.77], [1, 0.77], [1, 0.53], [1, 0.29]]];
function Pe(t, o) {
  let e = [...t.querySelectorAll(".spatial-links")], r = e.map((x) => [...x.querySelectorAll(".spatial-item")]), n = -1, l = 0, c = 0, i = 0, s = 0, h = null, p = null, f = null;
  function v() {
    if (n < 0) return;
    let x = h ?? p ?? f;
    r[n].forEach((a, u) => a.classList.toggle("lit", u === x));
  }
  function y() {
    n < 0 || (o(n, h ?? p), v());
  }
  r.forEach((x, a) => x.forEach((u, S) => {
    let b = u.querySelector("a");
    b.addEventListener("pointerenter", (w) => {
      w.pointerType !== "touch" && n === a && (h = S, y());
    }), b.addEventListener("pointerleave", () => {
      h = null, y();
    }), b.addEventListener("focus", () => {
      p = S, y();
    }), b.addEventListener("blur", () => {
      p = null, y();
    });
  }));
  function m(x) {
    x !== n && (n >= 0 && (o(n, null), r[n].forEach((a) => a.classList.remove("lit"))), n = x, h = p = f = null, e.forEach((a, u) => {
      a.hidden = u !== n;
    }));
  }
  function E(x, a) {
    a.forEach((u, S) => {
      let b = r[x][S];
      if (x === 2 && (b.classList.toggle("on-panel", !!u.w && !!u.h), u.w && u.h)) {
        b.style.setProperty("--px", u.x + "px"), b.style.setProperty("--py", u.y + "px"), b.style.setProperty("--pw", u.w + "px"), b.style.setProperty("--ph", u.h + "px");
        return;
      }
      let [w, D] = Ce[x][S], C = u.x - (w ? l - i - s : i + s), P = u.y - D * c, z = r[x][S].firstElementChild;
      z.style.transform = `rotate(${Math.atan2(P, C).toFixed(4)}rad) scaleX(${Math.hypot(C, P).toFixed(1)})`;
    });
  }
  function M() {
    Te.forEach((x, a) => E(a, x.map(([u, S, b]) => ({ x: u * l, y: S * c, side: b, depth: 0 }))));
  }
  function A() {
    l = t.clientWidth, c = t.clientHeight, i = Math.min(28, l * 0.025), s = Math.min(160, l * 0.29), r.forEach((x, a) => x.forEach((u, S) => {
      let [b, w] = Ce[a][S];
      u.style.setProperty("--card", s + "px"), u.style.setProperty("--left", (b ? l - i - s : i) + "px"), u.style.setProperty("--top", 100 * w + "%"), u.classList.toggle("right", !!b);
    })), M();
  }
  return { show: m, place: E, resize: A, still: M, hover(x, a) {
    n === x && (f = a, v());
  } };
}
// Share of act 1's transformation already played when the journey appears (rock about 3/4 up, orb starting).
const ACT1_FROM = .42;
function mountJourney(talk, openService) {
  const journey = d("#journey"), world = d("#world"), projects = d("#radovi");
  const canvas = world.querySelector("canvas"), poster = world.querySelector("img");
  const film = world.querySelector(".scene-film"), sprite = film.firstElementChild;
  const acts = [...journey.querySelectorAll(".act")], captions = acts.map(act => act.querySelector(".act-copy"));
  const chapters = [...journey.querySelectorAll(".chap-nav div a")], toggle = d("#motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width:740px)");
  const controller = new AbortController(), { signal } = controller;
  const alt = [copy.scene1, copy.scene2, copy.scene3], sheets = [];
  const links = Pe(world, (act, node) => deck?.select(act, node ?? (act === 2 ? selected : null)));
  // The visitor's pause is shared with every other effect through body.motion-paused and the 'concierge:motion'
  // event (concierge/client/motion-policy.ts). Reduced motion starts the journey paused; the visitor's own
  // "Pokreni" click overrides it for this page (as before the shared pause existed).
  let userPaused = document.body.classList.contains("motion-paused"), override = false;
  // The full-screen 3D story above already plays these acts, so a flat journey (journey--flat) keeps its scene still.
  const flat = journey.classList.contains("journey--flat");
  let paused = flat || userPaused || reduced.matches, visible = false, loading = false, deck = null, deckEvents;
  let fallback = new URLSearchParams(location.search).get("world") === "0" || navigator.connection?.saveData === true;
  let frame = 0, last = 0, position = null, current = -1, checkpoint = -1, selected = 0;
  let starts = [], heights = [], end = 0, viewport = 0;

  function schedule() {
    if (visible && !frame && !document.hidden && !signal.aborted) frame = requestAnimationFrame(render);
  }
  function measure() {
    starts = acts.map(act => act.getBoundingClientRect().top + scrollY);
    heights = acts.map(act => act.offsetHeight);
    end = projects.getBoundingClientRect().top + scrollY;
    viewport = innerHeight;
    schedule();
  }
  function resizeWorld() {
    deck?.resize(phone.matches);
    links.resize();
    measure();
  }
  function disposeDeck() {
    deckEvents?.abort();
    deck?.dispose();
    deck = null;
    links.still();
  }
  function useFallback() {
    fallback = true;
    disposeDeck();
    schedule();
  }
  async function loadDeck() {
    if (loading || deck || fallback || paused || signal.aborted || document.hidden) return;
    loading = true;
    try {
      const { createDeck } = await import("/ai-concierge-preview/assets/deck.js");
      if (signal.aborted || paused || !visible || document.hidden) return;
      deckEvents = new AbortController();
      deck = createDeck({
        canvas, screen: world, stage: world, small: phone.matches,
        orbGroundLight: .2, centeredCamera: true, orbAnchorAtBead: true,
        // Customer path reads 01–03 down the left column and 04–06 down the right: find, understand, answer | enquire, book, result.
        panelIcons: [1, 0, 2, 5, 3, 4],
        panelNames: phone.matches ? [...world.querySelectorAll(".spatial-links:last-of-type strong")].map(el => el.textContent.trim()) : [],
        place: links.place, hover: links.hover, talk, fail: useFallback,
        open: (act, index) => { if (act === 2) openService(index); }
      }, deckEvents.signal);
      if (!deck) useFallback();
      else deck.pause(true);
    } catch {
      useFallback();
    } finally {
      loading = false;
      schedule();
    }
  }
  function showSequence(act, progress) {
    if (!sheets[act]) {
      const image = new Image();
      sheets[act] = image;
      image.onload = schedule;
      image.src = "/assets/dx-home/scene-" + (act + 1) + ".webp";
    }
    const image = sheets[act];
    if (!image.naturalWidth) return false;
    const index = Math.round(progress * 23);
    if (film.dataset.frame !== act + "-" + index) {
      film.dataset.frame = act + "-" + index;
      sprite.style.backgroundImage = 'url("' + image.src + '")';
      sprite.style.backgroundPosition = index % 6 * 20 + "% " + Math.floor(index / 6) * 100 / 3 + "%";
    }
    return true;
  }
  function render(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const clamp = x => Math.max(0, Math.min(1, x));
    // Ease small wheel steps. Large jumps and chapter navigation land immediately.
    const target = scrollY, dt = last ? Math.min(now - last, 80) : 16;
    if (paused || position === null || Math.abs(target - position) > viewport * .55) position = target;
    else position += (target - position) * (1 - Math.exp(-dt / 64));
    if (Math.abs(target - position) > .5) { last = now; schedule(); }
    else { position = target; last = 0; }
    const arrival = clamp((target + viewport - end) / (viewport * .76));
    projects.style.setProperty("--arrival", String(paused ? 1 : arrival));
    world.style.opacity = String(paused ? 1 : 1 - arrival * .8);
    const y = position + viewport * .38;
    const act = y >= starts[2] ? 2 : y >= starts[1] ? 1 : 0;
    if (current !== act) {
      current = act;
      chapters.forEach((a, index) => a.setAttribute("aria-current", String(index === act)));
      poster.alt = alt[act];
    }
    const segment = ue(phone.matches)[act], fraction = clamp((y - starts[act]) / heights[act]);
    // Act 1 starts with the rock and orb already rising: from zero the first screen was empty fog with no orb.
    const run = act === 0 ? ACT1_FROM + (1 - ACT1_FROM) * clamp(fraction / .46) : clamp(fraction / .46), hold = clamp((fraction - .46) / .54);
    const story = pe(phone.matches, Math.min(segment.end - .001, segment.start + run * segment.run + hold * segment.stop));
    const active = !paused && arrival < 1;
    const live = active && !!deck;
    const sequence = active && fallback && showSequence(act, run);
    const renderer = live ? "webgl" : sequence ? "sequence" : "static";
    if (!live && !sequence) {
      const url = "/ai-concierge-preview/media/deck-v1/act-" + (act + 1) + "-poster-1280.webp";
      if (poster.getAttribute("src") !== url) poster.src = url;
    }
    if (world.dataset.renderer !== renderer) {
      world.dataset.renderer = renderer;
      poster.hidden = live || sequence;
      canvas.hidden = !live;
      film.hidden = !sequence;
      if (!live) links.still();
      else if (story.checkpoint === 2) deck.select(2, selected);
    }
    captions.forEach((caption, index) => {
      const opacity = paused ? 1 : index === act ? clamp(Math.min(fraction, 1 - fraction) / .12) : 0;
      caption.style.opacity = String(opacity);
      caption.style.visibility = opacity > .01 ? "visible" : "hidden";
    });
    const next = arrival > .86 ? -1 : paused ? act : story.checkpoint;
    if (checkpoint !== next) {
      links.show(next);
      checkpoint = next;
      if (next === 2) deck?.select(2, selected);
    }
    if (live) deck.update(story);
    deck?.pause(!live);
  }
  function sync() {
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.textContent = paused ? copy.resume : copy.pause;
    journey.dataset.motion = paused ? "off" : "on";
    position = null;
    if (paused || !visible || document.hidden) {
      cancelAnimationFrame(frame);
      frame = last = 0;
      deck?.pause(true);
    } else void loadDeck();
    schedule();
  }
  const recompute = () => { paused = flat || userPaused || (reduced.matches && !override); sync(); };
  toggle.addEventListener("click", () => {
    if (!paused) { document.body.classList.add("motion-paused"); document.dispatchEvent(new Event("concierge:motion")); return; }
    override = true;
    if (userPaused) { document.body.classList.remove("motion-paused"); document.dispatchEvent(new Event("concierge:motion")); }
    else recompute();
  }, {signal});
  document.addEventListener("concierge:motion", () => { userPaused = document.body.classList.contains("motion-paused"); recompute(); }, {signal});
  reduced.addEventListener("change", () => { override = false; recompute(); }, {signal});
  phone.addEventListener("change", () => { disposeDeck(); resizeWorld(); sync(); }, {signal});
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(journey.querySelector(".journey-content"));
  const size = new ResizeObserver(measure), stageSize = new ResizeObserver(resizeWorld);
  size.observe(d("#dx-home"));
  acts.forEach(act => size.observe(act));
  stageSize.observe(world);
  window.addEventListener("resize", measure, {signal});
  window.addEventListener("scroll", schedule, {passive:true, signal});
  document.addEventListener("visibilitychange", sync, {signal});
  function destroy() {
    controller.abort();
    observer.disconnect();
    size.disconnect();
    stageSize.disconnect();
    cancelAnimationFrame(frame);
    disposeDeck();
  }
  document.addEventListener("concierge:navigated", () => { if (!journey.isConnected) destroy(); }, {signal});
  window.addEventListener("pagehide", event => {
    if (event.persisted) deck?.pause(true);
    else destroy();
  }, {signal});
  window.addEventListener("pageshow", sync, {signal});
  resizeWorld();
  sync();
  return index => {
    selected = index;
    if (checkpoint === 2) deck?.select(2, index);
  };
}
var R = ["web", "growth", "auto"], Fe = ["cinematic", "visibility", "automate"];
function He(t) {
  let o = d("#start-guide"), e = d("#service-guide"), r = d("#guide-title"), n = d("#guide-copy"), l = d(".ways-grid"), c = d("#guide-next"), i = d("#guide-back"), s = R.map((a) => d('.way[data-dir="' + a + '"]')), h = matchMedia("(max-width:740px)"), p = matchMedia("(prefers-reduced-motion: reduce)"), f = -1, v, y = /* @__PURE__ */ new Map();
  function m() {
    f < 0 || (h.matches ? s[f] : l).after(e);
  }
  function E() {
    v?.abort(), f = -1, e.hidden = true, o.setAttribute("aria-expanded", "false"), s.forEach((a) => a.classList.remove("guided")), l.after(e);
  }
  async function M(a) {
    const u = R[a];
    const S = {
      locale, pageId: "home", goal: u === "web" ? "website" : u === "growth" ? "visibility" : "response",
      messages: [{ role: "user", content: copy.guidePrompt }], tourStep: Fe[a]
    };
    const b = new AbortController();
    v = b;
    let w = setTimeout(() => b.abort(), 15e3);
    try {
      await I("/api/concierge/session", { mode: "text", context: S }, b.signal);
      let D = "", C = await I("/api/concierge/chat", { context: S }, b.signal);
      if (!C.body) return;
      let P = false;
      if (await X(C.body, (q, _) => {
        if (q === "error" || q === "tool") throw new Error("Objašnjenje trenutno nije dostupno.");
        q === "delta" && typeof _.text == "string" && (D += _.text), q === "done" && (P = true);
      }), !P) return;
      let z = D.trim();
      f === a && !b.signal.aborted && z && (n.textContent = z, y.set(a, z));
    } catch {
    } finally {
      clearTimeout(w);
    }
  }
  function A(a) {
    v?.abort(), f = a;
    let u = directions[R[a]];
    s.forEach((S, b) => S.classList.toggle("guided", b === a)), e.hidden = false, m(), o.setAttribute("aria-expanded", "true"), d("#guide-count").textContent = "AI Concierge · " + (a + 1) + " / " + R.length, r.textContent = u.title, n.textContent = y.get(a) ?? u.detail, i.disabled = a === 0, c.textContent = a === R.length - 1 ? copy.projects : copy.nextService, r.focus({ preventScroll: true }), s[a].scrollIntoView({ block: h.matches ? "start" : "center", behavior: p.matches ? "instant" : "smooth" }), y.has(a) || M(a);
  }
  o.onclick = () => A(0), i.onclick = () => {
    f > 0 && A(f - 1);
  }, c.onclick = () => {
    if (f < R.length - 1) {
      A(f + 1);
      return;
    }
    E();
    let a = d("#radovi h2");
    a.tabIndex = -1, a.focus({ preventScroll: true }), d("#radovi").scrollIntoView({ behavior: p.matches ? "instant" : "smooth" });
  };
  function x() {
    E(), o.focus();
  }
  d("#guide-close").onclick = x, e.addEventListener("keydown", (a) => {
    a.key === "Escape" && (a.preventDefault(), x());
  }), d("#guide-ask").onclick = () => {
    if (f >= 0) {
      let a = directions[R[f]];
      t(a.title + " — " + a.detail);
    }
  }, s.forEach((a) => a.addEventListener("click", E)), h.addEventListener("change", m), window.addEventListener("pagehide", () => v?.abort());
}
var U = "web", fe = "", W = null, De = () => ({ goal: U === "auto" ? "response" : U === "growth" ? "visibility" : "website", messages: [], pageId: "home", locale }), qe = d("#help");
function G(t) {
  d("#context").textContent = t, d("#answer").textContent = "", d("#question").value = copy.question, qe.showModal(), d("#question").focus();
}
qe.addEventListener("close", () => {
  W?.abort(), W = null;
});
d("#ask").onsubmit = async (t) => {
  t.preventDefault(), W?.abort();
  let o = new AbortController();
  W = o;
  let e = d("#answer"), r = d("#ask button");
  r.disabled = true, e.textContent = copy.assistantConnecting;
  try {
    let n = De();
    n.messages = [{ role: "user", content: (d("#context").textContent + `
` + d("#question").value).slice(0, 1900) }], await I("/api/concierge/session", { mode: "text", context: n }, o.signal);
    let l = "", c = (i) => {
      l += i, e.textContent = l;
    };
    await Me(n, { signal: o.signal, onDelta: c, onAction: (i) => {
      i.type === "recommend" && c(`
` + i.reason);
    }, onSolution: (i) => c(`
` + i.diagnosis + `
` + i.nextAction) }), l || (e.textContent = copy.noAnswer);
  } catch {
    o.signal.aborted || (e.textContent = copy.assistantUnavailable);
  } finally {
    (!W || W === o) && (r.disabled = false);
  }
};
He(G);
var Ue = mountJourney(() => G(directions[U].detail), (t) => {
  const link = document.querySelector('#dx-home [data-module="' + t + '"]');
  if (link) location.assign(link.href);
}), me = d("#change-path");
function re(t, o = false) {
  U = t;
  let e = directions[t];
  me.value = t, document.querySelectorAll("[data-dir]").forEach((r) => r.setAttribute("aria-pressed", String(r.dataset.dir === t))), d("#goal-copy").textContent = e.goal, d("#path-title").textContent = e.heading, d("#path-desc").textContent = e.detail, d("#path-steps").replaceChildren(...e.steps.map((r) => k("li", r))), d("#system-note").textContent = e.system, document.querySelectorAll("[data-module]").forEach((r) => r.classList.toggle("selected", e.modules.includes(Number(r.dataset.module)))), Ue(e.modules[0]), o && (d("#smjer").scrollIntoView(), d("#path-title").focus({ preventScroll: true }));
}
document.querySelectorAll("[data-dir]").forEach((t) => {
  t.onclick = () => {
    re(t.dataset.dir), d("#journey").scrollIntoView({ block: "start" }), d("#cilj h2").focus({ preventScroll: true });
  };
});
me.onchange = () => re(me.value);
d("#new-site").onclick = (t) => {
  t.preventDefault(), re("web", true);
};
d("#path-help").onclick = () => G(directions[U].title + " — " + directions[U].detail);
document.querySelectorAll("[data-help]").forEach((t) => t.onclick = () => G(t.dataset.help));
document.querySelectorAll(".chap-nav a").forEach((t) => t.onclick = () => {
  let o = document.querySelector(t.hash + " h2");
  o?.setAttribute("tabindex", "-1"), o?.focus({ preventScroll: true });
});
re("web");
matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches && document.querySelectorAll(".case, .way").forEach((t) => {
  let o;
  t.onpointerenter = () => {
    o = t.getBoundingClientRect();
  }, t.onpointermove = (e) => {
    o && (t.style.setProperty("--ry", (e.clientX - o.left) / o.width * 4 - 2 + "deg"), t.style.setProperty("--rx", 2 - (e.clientY - o.top) / o.height * 4 + "deg"));
  }, t.onpointerleave = () => {
    t.style.removeProperty("--rx"), t.style.removeProperty("--ry");
  };
});
var Ie = d("#scan"), F = d("#url"), L = d("#result"), ne = d("#scan button"), $e = d("#signal-board");
Se(d("#demo-dial"));
d("#see-priorities").onclick = () => d("#example").click();
var Y = null;
function Ye() {
  Y?.abort(), L.hidden = true, $e.hidden = false, ne.disabled = false, F.focus();
}
function oe(t, o) {
  $e.hidden = true, L.hidden = false, L.replaceChildren();
  let e = k("button", "×", "close");
  e.setAttribute("aria-label", copy.closeResult), e.onclick = Ye, L.append(e, k("span", t, "micro"), k("h2", o)), L.focus();
}
function Re() {
  let t = k("button", copy.explain, "text-button");
  t.onclick = () => G(fe), L.append(t);
}
d("#example").onclick = () => {
  Y?.abort(), ne.disabled = false, oe(copy.example, copy.recommendations), fe = copy.example + " — " + copy.contact, L.append(k("p", copy.contact), k("p", copy.images), k("p", copy.headline), k("small", copy.exampleNote)), Re();
};
const impactByCategory = {
  "Put do upita": copy.enquiryImpact,
  "Vidljivost u pretrazi i AI": copy.searchImpact,
  "Sadržaj i poruka": copy.contentImpact,
  "Tehnička osnova": copy.technicalImpact
};
function renderAudit(report) {
  const domain = new URL(report.finalUrl).hostname;
  const { checks, limitations } = localAudit(report, locale);
  const scores = je(checks);
  const priorities = Le(checks, 3);
  const top = priorities[0] ?? checks[0];
  oe("X Signal · " + domain, copy.result);
  const date = new Date(report.checkedAt).toLocaleString({ bs: "bs-BA", en: "en-GB", de: "de-DE" }[locale]);
  L.append(k("p", date + " · " + copy.measured));
  if (scores.scored) L.append(Ee(scores.score));
  if (top) {
    L.append(k("h3", top.title), k("p", top.evidence));
    if (impactByCategory[top.category]) L.append(k("p", impactByCategory[top.category]));
    if (top.recommendation) L.append(k("p", copy.nextStep + " — " + top.recommendation));
  }
  fe = copy.signalFor + " " + domain + ": " + (top ? [top.title, top.evidence, top.recommendation].filter(Boolean).join(" ") : copy.noChecks);
  Re();
  const details = document.createElement("details");
  details.append(k("summary", copy.scope));
  if (priorities.length > 1) {
    details.append(k("strong", copy.other));
    for (const priority of priorities.slice(1)) details.append(k("p", priority.title + " — " + priority.recommendation));
  }
  for (const check of checks) details.append(k("p", check.title + " — " + check.evidence));
  details.append(k("p", scoreScope(locale, scores)), ...limitations.map((text) => k("p", text)));
  L.append(details);
}
F.oninput = () => F.setCustomValidity("");
Ie.onsubmit = async (t) => {
  t.preventDefault();
  let o;
  try {
    let n = F.value.trim();
    if (o = new URL(/^[a-z][a-z\d+.-]*:/i.test(n) ? n : "https://" + n), !["https:", "http:"].includes(o.protocol) || !o.hostname.includes(".") || o.username || o.password) throw new Error();
  } catch {
    F.setCustomValidity(copy.invalidUrl), F.reportValidity();
    return;
  }
  Y?.abort();
  let e = new AbortController();
  Y = e, ne.disabled = true, oe("X Signal · " + o.hostname, copy.checking);
  let r = k("p", copy.connecting);
  r.setAttribute("role", "status"), L.append(r);
  try {
    await I("/api/concierge/session", { mode: "audit", context: De() }, e.signal);
    let n = await I("/api/concierge/audit", { url: o.href }, e.signal);
    if (!n.body) throw new Error();
    let l = false;
    if (await X(n.body, (c, i) => {
      if (!e.signal.aborted) {
        if (c === "progress" && (r.textContent = auditText(i.message, locale)), c === "error") throw new Error();
        c === "result" && (renderAudit(i), l = true);
      }
    }), !l) throw new Error();
  } catch {
    if (!e.signal.aborted) {
      oe("X Signal · " + o.hostname, copy.incomplete), L.append(k("p", copy.unavailable));
      let n = k("button", copy.retry, "text-button");
      n.onclick = () => Ie.requestSubmit(), L.append(n);
    }
  } finally {
    Y === e && (ne.disabled = false);
  }
};
