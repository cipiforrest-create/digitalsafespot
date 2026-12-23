import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import formLead from '../server/form-lead';
import { formatEnquiry } from '../server/enquiry-format';
import { fromEmail, smtpConfig, teamInbox } from '../server/core/config';
import { setMailTransport, type Mail } from '../server/mail';
import { flushOutbox } from '../server/outbox';
import { resetKvCache } from '../server/state/kv';
import type { Request } from '../server/http';

const KEYS = ['SMTP_USER', 'SMTP_PASSWORD', 'SMTP_HOST', 'SMTP_PORT', 'LEAD_NOTIFY_EMAIL', 'LEAD_FROM_EMAIL', 'N8N_WEBHOOK_URL', 'KV_REST_API_URL', 'KV_REST_API_TOKEN'];
function env(t: TestContext, values: Record<string, string>) {
  for (const key of KEYS) delete process.env[key];
  Object.assign(process.env, values); resetKvCache();
  t.after(() => { for (const key of KEYS) delete process.env[key]; resetKvCache(); });
}
let ip = 10;
async function post(body: unknown, headers: Record<string, string> = {}) {
  const out = { status: 0, body: undefined as unknown };
  const res = { status(code: number) { out.status = code; return res; }, json(value: unknown) { out.body = value; } };
  await formLead({ method: 'POST', headers: { host: 'qa.example', origin: 'https://qa.example', 'x-forwarded-for': `203.0.113.${ip++}`, ...headers }, body } as unknown as Request, res);
  return out;
}
/** The site's database (Upstash REST) in memory, through the same HTTP calls as production. */
function fakeDatabase(t: TestContext) {
  const values = new Map<string, string>(), sets = new Map<string, Set<string>>(); let down = false;
  const run = ([name, key, ...rest]: string[]): unknown => {
    if (name === 'GET') return values.get(key) ?? null;
    if (name === 'SET') { if (rest.includes('NX') && values.has(key)) return null; values.set(key, rest[0]); return 'OK'; }
    if (name === 'SADD') { sets.set(key, (sets.get(key) ?? new Set()).add(rest[0])); return 1; }
    if (name === 'SREM') return sets.get(key)?.delete(rest[0]) ? 1 : 0;
    if (name === 'SMEMBERS') return [...sets.get(key) ?? []];
    if (name === 'EVAL') return 1;
    throw new Error('unexpected ' + name);
  };
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    if (down) throw new Error('database down');
    const command = JSON.parse(String(init.body));
    return new Response(JSON.stringify(String(url).endsWith('/pipeline') ? command.map((c: string[]) => ({ result: run(c) })) : { result: run(command) }));
  });
  return { values, pending: () => run(['SMEMBERS', 'dx:mail:pending']) as string[], setDown: (v: boolean) => { down = v; } };
}
const DB = { KV_REST_API_URL: 'https://db.example', KV_REST_API_TOKEN: 'unit' };
const MAILBOX = { SMTP_USER: 'owner@gmail.example', SMTP_PASSWORD: 'abcd efgh' };
const contact = () => ({ ime: 'Ana Kovač', kontakt: 'ana@example.com', poruka: 'Trebam <b>web</b> & AI', izvor: '/kontakt.html', consent: 'on', vrijeme: new Date().toISOString() + Math.random() });

test('mailbox settings: Gmail by default, the mailbox writes to itself, spaces in an app password are ignored', t => {
  env(t, {}); assert.equal(smtpConfig(), null); assert.equal(teamInbox(), 'marketing@digital-x-marketing.com');
  env(t, MAILBOX);
  assert.deepEqual(smtpConfig(), { host: 'smtp.gmail.com', port: 465, user: 'owner@gmail.example', password: 'abcdefgh' });
  assert.equal(teamInbox(), 'owner@gmail.example'); assert.equal(fromEmail(), 'Digital X web <owner@gmail.example>');
});

test('a form reaches a real SMTP server with the visitor as reply address', async t => {
  let received = ''; const commands: string[] = [];
  const server = createServer(socket => {
    let data = false, buffer = ''; socket.write('220 test ESMTP\r\n');
    socket.on('data', chunk => {
      buffer += chunk;
      if (data) { if (!buffer.includes('\r\n.\r\n')) return; received = buffer; buffer = ''; data = false; socket.write('250 stored\r\n'); return; }
      for (let i = buffer.indexOf('\r\n'); i >= 0 && !data; i = buffer.indexOf('\r\n')) {
        const line = buffer.slice(0, i); buffer = buffer.slice(i + 2); commands.push(line);
        if (/^EHLO/i.test(line)) socket.write('250-test\r\n250 AUTH PLAIN\r\n');
        else if (/^AUTH/i.test(line)) socket.write('235 ok\r\n');
        else if (/^DATA/i.test(line)) { data = true; socket.write('354 go\r\n'); }
        else if (/^QUIT/i.test(line)) socket.end('221 bye\r\n'); else socket.write('250 ok\r\n');
      }
    }); socket.on('error', () => undefined);
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve)); t.after(() => { server.close(); });
  env(t, { ...MAILBOX, SMTP_HOST: '127.0.0.1', SMTP_PORT: String((server.address() as AddressInfo).port) });
  assert.deepEqual(await post(contact()), { status: 200, body: { ok: true } });
  assert.ok(commands.some(c => c.startsWith('RCPT TO:<owner@gmail.example>')));
  assert.match(received, /Reply-To: ana@example\.com/); assert.match(received, /Message-ID: <form-[0-9a-f]{32}@digital-x-marketing\.com>/);
});

test('shop order e-mail holds the order, the customer and the campaign, with every value escaped', () => {
  const mail = formatEnquiry({ source: 'Digital X Shop Checkout', orderRef: 'DX-1', productName: 'Smart Website Launch', priceBam: '499.00 BAM', name: 'Ana\r\nBcc: x@y.z', email: 'ana@example.com', kontakt: 'ana@example.com', phone: '061 123 456', street: 'Ulica 1', city: 'Sarajevo', notes: '<script>alert(1)</script>', website: '',
    tracking: { event_id: 'e', consent: 'all', page: 'p', attribution: { utm_source: 'google', gclid: 'G1' } } });
  assert.equal(mail.subject, 'Nova narudžba DX-1 — Smart Website Launch (499.00 BAM) — Ana Bcc: x@y.z');
  for (const part of ['DX-1', '499.00 BAM', '061 123 456', 'Ulica 1', 'Sarajevo', 'Izvor posjete: google · klik s oglasa ili objave: Google Ads']) assert.ok(mail.text.includes(part), part);
  assert.doesNotMatch(mail.html, /<script>/); assert.equal(mail.text.match(/ana@example\.com/g)!.length, 1); assert.equal(mail.replyTo, 'ana@example.com');
  assert.equal(formatEnquiry({ kontakt: '061 123 456' }).replyTo, undefined);
});

test('mailbox down: the enquiry is stored, the visitor sees success, and it is e-mailed once the mailbox works', async t => {
  env(t, { ...DB, ...MAILBOX }); const db = fakeDatabase(t); const sent: Mail[] = []; let working = false;
  t.mock.method(console, 'error', () => undefined);
  t.after(setMailTransport(async mail => { if (!working) throw Object.assign(new Error('x'), { code: 'EAUTH' }); sent.push(mail); }));
  const body = contact();
  assert.equal((await post(body)).status, 200); assert.equal(sent.length, 0); assert.equal(db.pending().length, 1);
  working = true;
  assert.equal((await post(contact())).status, 200, 'the next enquiry also sends the waiting one');
  assert.equal(sent.length, 2); assert.equal(db.pending().length, 0); assert.match(sent[1].text, /Ana Kovač/);
  await post(body); assert.equal(sent.length, 2, 'a repeated request sends nothing new');
  assert.equal(await flushOutbox(), 0);
});

test('no mailbox yet: enquiries are stored for later; database down: e-mail still goes out; both down: no false success', async t => {
  env(t, DB); const db = fakeDatabase(t); t.mock.method(console, 'error', () => undefined);
  assert.equal((await post(contact())).status, 200); assert.equal(db.pending().length, 1);
  Object.assign(process.env, MAILBOX); const sent: Mail[] = []; const restore = setMailTransport(async mail => { sent.push(mail); }); db.setDown(true);
  assert.equal((await post(contact())).status, 200); assert.equal(sent.length, 1);
  restore(); t.after(setMailTransport(async () => { throw new Error('down'); }));
  assert.deepEqual(await post(contact()), { status: 503, body: { fallback: true } });
});

test('form guard: other sites, bots and floods are refused', async t => {
  env(t, MAILBOX); let sends = 0; t.after(setMailTransport(async () => { sends++; }));
  assert.equal((await post(contact(), { origin: 'https://evil.example' })).status, 403);
  assert.equal((await post({ ...contact(), website: 'bot' })).status, 200);
  assert.equal((await post({ ...contact(), poruka: 'x'.repeat(70_000) })).status, 413);
  assert.equal(sends, 0);
  let last = 0; for (let i = 0; i < 21; i++) last = (await post(contact(), { 'x-forwarded-for': '198.51.100.9' })).status;
  assert.equal(last, 429); assert.equal(sends, 20);
});
