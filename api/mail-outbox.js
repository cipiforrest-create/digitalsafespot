// Stable entry point for the daily Vercel cron; implementation is compiled server-side.
module.exports = (req, res) => require('../.concierge/mail-outbox.cjs').default(req, res);
