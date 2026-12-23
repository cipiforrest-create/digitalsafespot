# Enquiries and shop orders by e-mail

Every website form, the free audit, shop orders, the AI enquiry form and confirmed AI chat enquiries take the same route:

1. The enquiry is saved in the site's own database (Vercel KV, already used by the AI assistant).
2. It is e-mailed through the owner's mailbox over SMTP. No mail platform is involved; the `nodemailer` library is part of the site.
3. If the mailbox refuses or is offline, the saved copy is sent again after the next successful e-mail and once a day (`/api/mail-outbox`, cron in `vercel.json`).

The visitor sees success only if step 1 or 2 worked. If both fail, the page opens a pre-filled e-mail. Copies are deleted 30 days after sending, unsent ones after 90 days.

## Settings (Vercel → Environment Variables → Production; server-only, never `NEXT_PUBLIC_`, never in chat or git)

| Name | Value |
| --- | --- |
| `SMTP_USER` | The Gmail address that should receive enquiries. It sends to itself. |
| `SMTP_PASSWORD` | A Google **app password** (Google Account → Security; needs 2-Step Verification). Not the normal password. |
| `LEAD_NOTIFY_EMAIL` | Optional: another recipient. |
| `SMTP_HOST`, `SMTP_PORT` | Optional, for a mailbox outside Gmail. Default `smtp.gmail.com`, `465`. |
| `CRON_SECRET` | Optional: protects the retry address. |

Redeploy after changing them. Enquiries saved before the mailbox was connected are sent automatically (up to 90 days back).
If you change your Google password, Google revokes app passwords: create a new one and redeploy.

Code: `concierge/server/mail.ts` (SMTP), `outbox.ts` (safety copies), `form-lead.ts` (forms and orders), `enquiry-format.ts` (e-mail content). Tests: `concierge/tests/mail.test.ts`.
