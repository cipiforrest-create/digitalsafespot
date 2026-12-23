// Digital X — Meta Conversions API relay (Vercel Node function).
// The browser sends the same event_id it gave the Meta Pixel; Meta deduplicates the pair.
// Secrets: META_CAPI_ACCESS_TOKEN is server-only and is never logged or returned.
// PII: user_data must already be SHA-256 hashed by the browser; anything else is normalised and hashed
// here before it leaves, so unhashed PII is never sent to Meta.
const { createHash } = require("node:crypto");

const META_EVENT = { page_view: "PageView", generate_lead: "Lead", schedule_meeting: "Schedule", contact_click: "Contact", view_service: "ViewContent" };
const DEFAULT_PIXEL_ID = "1167934509327239";
const DEFAULT_API_VERSION = "v25.0"; // v21.0 is removed by Meta on 21 Jan 2027.
const ALLOWED_HOSTS = new Set(["digital-x-marketing.com", "www.digital-x-marketing.com"]);
const HASHED_KEYS = ["em", "ph", "fn", "ln", "ct", "st", "zp", "country", "external_id"];
const sha256 = (v) => createHash("sha256").update(v).digest("hex");
const isSha256 = (v) => /^[a-f0-9]{64}$/.test(v);

const NORMALIZE = {
  em: (v) => v.trim().toLowerCase(),
  ph: (v) => { let d = v.replace(/[^\d+]/g, ""); if (d.startsWith("+")) return d.slice(1).replace(/\D/g, ""); d = d.replace(/\D/g, ""); if (d.startsWith("00")) return d.slice(2); if (d.startsWith("0")) return "387" + d.slice(1); return d; },
  fn: (v) => v.trim().toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}]/gu, ""),
  ln: (v) => NORMALIZE.fn(v), ct: (v) => NORMALIZE.fn(v), st: (v) => NORMALIZE.fn(v),
  zp: (v) => v.trim().toLowerCase().replace(/[\s-]/g, ""),
  country: (v) => v.trim().toLowerCase().slice(0, 2),
  external_id: (v) => v.trim().toLowerCase(),
};

/** Returns only SHA-256 digests. Raw values are normalised and hashed, never passed through. */
function hashUserData(input) {
  const out = {};
  if (!input || typeof input !== "object") return out;
  for (const key of HASHED_KEYS) {
    const raw = input[key];
    if (typeof raw !== "string" || !raw.trim()) continue;
    const lower = raw.trim().toLowerCase();
    const value = isSha256(lower) ? lower : sha256(NORMALIZE[key](raw));
    if (value) out[key] = [value];
  }
  return out;
}

function readCookie(header, name) {
  const m = String(header || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : undefined;
}
const validFbId = (v) => typeof v === "string" && /^fb\.\d\.\d{10,14}\.[\w.-]{1,500}$/.test(v) ? v : undefined;

function clientIp(headers) {
  const fwd = String(headers["x-forwarded-for"] || "").split(",")[0].trim();
  return fwd || String(headers["x-real-ip"] || "").trim() || undefined;
}

function hostOf(url) { try { return new URL(url).hostname; } catch { return ""; } }
function allowedHost(host, requestHost) { return ALLOWED_HOSTS.has(host) || (host && host === requestHost) || host.endsWith(".vercel.app"); }

/** Validates the browser body and builds one Meta server event. Throws Error with .status on bad input. */
function buildServerEvent(body, headers = {}, now = Date.now()) {
  const fail = (msg) => Object.assign(new Error(msg), { status: 400 });
  if (!body || typeof body !== "object") throw fail("invalid body");
  const metaName = META_EVENT[body.event_name];
  if (!metaName) throw fail("unknown event");
  if (typeof body.event_id !== "string" || !/^[\w.:-]{8,120}$/.test(body.event_id)) throw fail("invalid event_id");
  const requestHost = String(headers.host || "").split(":")[0];
  const sourceUrl = String(body.event_source_url || "");
  if (!allowedHost(hostOf(sourceUrl), requestHost)) throw fail("invalid event_source_url");
  const nowSec = Math.floor(now / 1000);
  let eventTime = Number(body.event_time);
  if (!Number.isFinite(eventTime) || eventTime > nowSec + 300 || eventTime < nowSec - 7 * 86400) eventTime = nowSec;

  const user = hashUserData(body.user_data);
  const ip = clientIp(headers); if (ip) user.client_ip_address = ip;
  const ua = headers["user-agent"]; if (ua) user.client_user_agent = String(ua).slice(0, 512);
  const fbp = validFbId(body.fbp) || validFbId(readCookie(headers.cookie, "_fbp"));
  const fbc = validFbId(body.fbc) || validFbId(readCookie(headers.cookie, "_fbc"));
  if (fbp) user.fbp = fbp;
  if (fbc) user.fbc = fbc;

  const custom = {};
  if (body.custom_data && typeof body.custom_data === "object") {
    for (const [k, v] of Object.entries(body.custom_data).slice(0, 20)) {
      if (!/^[a-z0-9_]{1,40}$/i.test(k)) continue;
      if (typeof v === "string") custom[k] = v.slice(0, 200);
      else if (typeof v === "number" && Number.isFinite(v)) custom[k] = v;
      else if (typeof v === "boolean") custom[k] = v;
    }
  }
  if (body.value !== undefined) {
    const value = Number(body.value);
    if (Number.isFinite(value) && value >= 0) custom.value = value;
    if (body.currency === "BAM" || body.currency === "EUR") custom.currency = body.currency;
  }
  return { event_name: metaName, event_id: body.event_id, event_time: eventTime, event_source_url: sourceUrl.slice(0, 1000), action_source: "website", user_data: user, custom_data: custom };
}

/** Removes the access token from anything that could be logged. */
function scrub(text, token) {
  let out = String(text || "");
  if (token) out = out.split(token).join("[redacted]");
  return out.replace(/access_token=[^&\s"]+/gi, "access_token=[redacted]").slice(0, 500);
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const raw = typeof req.body === "string" ? req.body : await new Promise((resolve, reject) => {
    let d = ""; req.on("data", (c) => { d += c; if (d.length > 16384) reject(Object.assign(new Error("too large"), { status: 413 })); }); req.on("end", () => resolve(d)); req.on("error", reject);
  });
  if (raw.length > 16384) throw Object.assign(new Error("too large"), { status: 413 });
  try { return raw ? JSON.parse(raw) : {}; } catch { throw Object.assign(new Error("invalid json"), { status: 400 }); }
}

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "Method not allowed" }); return; }
  const headers = req.headers || {};
  const origin = headers.origin;
  if (origin && !allowedHost(hostOf(origin), String(headers.host || "").split(":")[0])) { res.status(403).json({ error: "Forbidden" }); return; }

  const token = process.env.META_CAPI_ACCESS_TOKEN;
  const pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || DEFAULT_PIXEL_ID;
  const version = process.env.META_CAPI_API_VERSION || DEFAULT_API_VERSION;
  let event;
  try { event = buildServerEvent(await readBody(req), headers); }
  catch (err) { res.status(err.status || 400).json({ error: err.message }); return; }
  if (!token || !/^\d{6,20}$/.test(pixelId) || !/^v\d+\.\d+$/.test(version)) { res.status(202).json({ ok: false, configured: false }); return; }

  const payload = { data: [event], access_token: token };
  if (process.env.META_CAPI_TEST_EVENT_CODE) payload.test_event_code = process.env.META_CAPI_TEST_EVENT_CODE;
  try {
    const r = await fetch(`https://graph.facebook.com/${version}/${pixelId}/events`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) {
      const text = await r.text().catch(() => "");
      console.error(`[capi] Meta rejected ${event.event_name} (${event.event_id}): HTTP ${r.status} ${scrub(text, token)}`);
      res.status(502).json({ ok: false });
      return;
    }
    res.status(200).json({ ok: true, event_id: event.event_id });
  } catch (err) {
    console.error(`[capi] Meta request failed for ${event.event_name} (${event.event_id}): ${scrub(err && err.message, token)}`);
    res.status(502).json({ ok: false });
  }
}

module.exports = handler;
module.exports.buildServerEvent = buildServerEvent;
module.exports.hashUserData = hashUserData;
module.exports.scrub = scrub;
module.exports.META_EVENT = META_EVENT;
