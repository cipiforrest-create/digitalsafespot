import { createHash } from 'node:crypto';
import { HttpError, type Request } from './http';
import { n8nWebhookUrl } from './core/config';
import { enforce } from './state/ratelimit';
import { teamInbox } from './mail';
import { deliverMail, flushOutbox } from './outbox';
import { formatEnquiry } from './enquiry-format';
// All website forms, the free audit and shop orders (api/lead.js). Contract with the pages: 200 {ok:true} only when the
// enquiry was e-mailed or safely stored; otherwise 503 {fallback:true}, and the page opens a pre-filled e-mail instead.
type Reply = { status(code: number): Reply; json(body: unknown): unknown };
async function readBody(req: Request): Promise<Record<string, unknown>> {
  let body: unknown = req.body;
  if (!body || typeof body === 'string') {
    try {
      const raw = typeof body === 'string' ? body : await new Promise<string>((resolve, reject) => { let d = ''; req.on('data', c => { d += c; }); req.on('end', () => resolve(d)); req.on('error', reject); });
      body = raw ? JSON.parse(raw) : {};
    } catch { body = {}; }
  }
  return body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : {};
}
function sameSite(req: Request): boolean {
  const origin = req.headers.origin; if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}
async function forward(url: string, body: Record<string, unknown>, req: Request): Promise<boolean> {
  try {
    const response = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(5000), headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, primljeno: new Date().toISOString(), ua: req.headers['user-agent'] || '', ip: req.headers['x-forwarded-for'] || '' }) });
    return response.ok;
  } catch { return false; }
}
export default async function handler(req: Request, res: Reply): Promise<void> {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  const body = await readBody(req);
  if (body.website) { res.status(200).json({ ok: true }); return; } // honeypot: pretend success so bots do not retry
  if (!String(body.kontakt || body.email || '').trim()) { res.status(400).json({ error: 'Nedostaje kontakt.' }); return; }
  if (!sameSite(req)) { res.status(403).json({ error: 'Forbidden' }); return; }
  const content = JSON.stringify(body);
  if (content.length > 64_000) { res.status(413).json({ error: 'Too large' }); return; }
  try { await enforce(req, 'form'); } catch (error) { if (error instanceof HttpError && error.status === 429) { res.status(429).json({ fallback: true }); return; } throw error; }

  // The key comes from the content, never from the visitor: a repeated request sends one e-mail, a new one its own.
  const key = `form-${createHash('sha256').update(content).digest('hex').slice(0, 32)}`;
  const webhook = n8nWebhookUrl();
  const [mail, forwarded] = await Promise.all([deliverMail({ ...formatEnquiry(body), to: teamInbox(), key }), webhook ? forward(webhook, body, req) : false]);
  if (mail === 'sent') await flushOutbox(3, 2000);
  if (mail || forwarded) res.status(200).json({ ok: true }); else res.status(503).json({ fallback: true });
}
