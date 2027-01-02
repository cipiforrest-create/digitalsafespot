import { getKv } from './state/kv';
import { kvConfigured } from './core/config';
import { mailConfigured, sendMail, type Mail } from './mail';
// Every enquiry is saved first and e-mailed second, so a mailbox problem never loses one. Unsent copies are sent again
// after the next successful e-mail and once a day (api/mail-outbox.js, cron in vercel.json).
type Entry = { mail: Mail; createdAt: number; sentAt: number | null };
const DAY = 24 * 60 * 60, UNSENT_TTL = 90 * DAY, SENT_TTL = 30 * DAY;
const PENDING = 'dx:mail:pending';
const entryKey = (key: string) => `dx:mail:msg:${key}`;
async function read(key: string): Promise<Entry | null> {
  const raw = await getKv().get(entryKey(key));
  if (!raw) return null;
  try { return JSON.parse(raw) as Entry; } catch { return null; }
}
async function markSent(key: string, entry: Entry): Promise<void> {
  await getKv().set(entryKey(key), JSON.stringify({ ...entry, sentAt: Date.now() }), SENT_TTL);
  await getKv().pipeline([['SREM', PENDING, key]]);
}
/** Error codes only: the message could contain an address. */
const logFailure = (step: string, error: unknown) => {
  const e = error as { code?: string; responseCode?: number; name?: string };
  console.error(`[enquiry-mail] ${step} failed: ${e?.code || e?.name || 'error'}${e?.responseCode ? ` ${e.responseCode}` : ''}`);
};

/** 'sent' = the mail server accepted it; 'saved' = stored and queued for retry; null = neither, so claim nothing. */
export async function deliverMail(mail: Mail): Promise<'sent' | 'saved' | null> {
  const entry: Entry = { mail, createdAt: Date.now(), sentAt: null };
  let saved = false;
  if (kvConfigured()) { // the in-memory development store is not a safety copy
    try {
      if ((await read(mail.key))?.sentAt) return 'sent';
      await getKv().set(entryKey(mail.key), JSON.stringify(entry), UNSENT_TTL);
      await getKv().pipeline([['SADD', PENDING, mail.key]]);
      saved = true;
    } catch (error) { logFailure('saving', error); }
  }
  if (mailConfigured()) {
    try {
      await sendMail(mail);
      if (saved) { try { await markSent(mail.key, entry); } catch (error) { logFailure('updating', error); } }
      return 'sent';
    } catch (error) { logFailure('sending', error); }
  }
  return saved ? 'saved' : null;
}

/** Sends stored copies that did not go out yet. Stops at the first failure: the mailbox is still unavailable. */
export async function flushOutbox(limit = 20, budgetMs = 15_000): Promise<number> {
  if (!mailConfigured() || !kvConfigured()) return 0;
  const started = Date.now(); let sent = 0;
  try {
    const [keys] = await getKv().pipeline([['SMEMBERS', PENDING]]) as [string[] | null];
    if (!keys?.length || !(await getKv().setNX('dx:mail:flush', '1', 60_000))) return 0; // one retry run per minute
    for (const key of keys.slice(0, limit)) {
      if (Date.now() - started > budgetMs) break;
      const entry = await read(key);
      if (!entry || entry.sentAt) { await getKv().pipeline([['SREM', PENDING, key]]); continue; }
      await sendMail(entry.mail);
      await markSent(key, entry); sent++;
    }
  } catch (error) { logFailure('retrying', error); }
  return sent;
}
