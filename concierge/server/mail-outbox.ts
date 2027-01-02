import { json, type Request, type Response } from './http';
import { cronSecret } from './core/config';
import { flushOutbox } from './outbox';
/** Daily retry of enquiries that could not be e-mailed. It only ever sends stored copies to their original recipient and reveals nothing. */
export default async function handler(req: Request, res: Response): Promise<void> {
  const secret = cronSecret();
  if (secret && req.headers.authorization !== `Bearer ${secret}`) { json(res, 401, { ok: false }); return; }
  await flushOutbox();
  json(res, 200, { ok: true });
}
