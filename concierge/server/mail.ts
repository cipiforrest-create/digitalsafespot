import nodemailer from 'nodemailer';
import { smtpConfig, teamInbox as configTeamInbox, fromEmail } from './core/config';
// Plain SMTP through the owner's own mailbox (Gmail by default): no mail platform in between.
// Needs SMTP_USER and SMTP_PASSWORD (for Gmail an app password). Server-only, never logged.
export type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string; key: string };
export type MailTransport = (mail: Mail) => Promise<void>;
export const mailConfigured = () => smtpConfig() !== null;
export const teamInbox = () => configTeamInbox();
const TOTAL_MS = 12_000; // the lead function has 20 s, and the safety copy is retried later anyway

const smtp: MailTransport = async (mail) => {
  const config = smtpConfig();
  if (!config) throw new Error('mail_not_configured');
  const local = ['127.0.0.1', 'localhost'].includes(config.host);
  const transport = nodemailer.createTransport({
    host: config.host, port: config.port, secure: config.port === 465, requireTLS: !local, // never send a password unencrypted
    auth: { user: config.user, pass: config.password },
    connectionTimeout: 7000, greetingTimeout: 7000, socketTimeout: 7000, dnsTimeout: 4000,
  });
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      transport.sendMail({
        from: fromEmail(), to: mail.to, replyTo: mail.replyTo, subject: mail.subject.slice(0, 180), html: mail.html, text: mail.text,
        messageId: `<${mail.key.replace(/[^\w.-]/g, '')}@digital-x-marketing.com>`, // same ID on a retry, so a mailbox can spot a duplicate
      }),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(Object.assign(new Error('mail_timeout'), { code: 'ETIMEDOUT' })), TOTAL_MS); }),
    ]);
  } finally { clearTimeout(timer); transport.close(); }
};
let active: MailTransport = smtp;
/** Sends one e-mail. Throws unless the mail server accepted it. */
export const sendMail: MailTransport = (mail) => active(mail);
/** Test hook: replace the mail server. Returns a restore callback. */
export function setMailTransport(next: MailTransport): () => void { const previous = active; active = next; return () => { active = previous; }; }
