// Digital X — enquiry intake (Vercel Node function). Implementation is compiled server-side from concierge/server.
// AI Concierge requests use a strict, consented contract; every other website form and shop order goes to form-lead.
// Both save the enquiry, e-mail it to the owner's inbox, and answer 200 only when one of those succeeded.
module.exports = async (req, res) => {
  const payload = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : req.body;
  if (payload?.source === 'AI Concierge') {
    req.body = payload;
    return require('../.concierge/lead.cjs').default(req, res);
  }
  return require('../.concierge/form-lead.cjs').default(req, res);
};
