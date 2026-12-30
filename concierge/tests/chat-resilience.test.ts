// An answer must survive an action the site does not have, and a dropped connection to the AI service.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chat } from '../server/gemini';

process.env.GEMINI_API_KEY ||= 'test-key'; process.env.CONCIERGE_SESSION_SECRET ||= 'x'.repeat(40);
type Chunk = Record<string, unknown> | 'drop';
const says = (text: string): Chunk => ({ candidates: [{ content: { parts: [{ text }] } }] });
const acts = (name: string, args: Record<string, unknown> = {}): Chunk => ({ candidates: [{ content: { parts: [{ functionCall: { name, args } }] } }] });
const broken: Chunk = { error: { code: 503, message: 'overloaded' } };
/** Runs one turn against scripted AI replies: a list of chunks per request, or an HTTP status. */
async function turn(...replies: (Chunk[] | number)[]) {
  const original = globalThis.fetch, warn = console.warn; const bodies: Record<string, unknown>[] = [], logs: string[] = [], events: [string, Record<string, unknown>][] = [];
  console.warn = (...parts: unknown[]) => { logs.push(parts.join(' ')); };
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    bodies.push(JSON.parse(String(init.body))); const reply = replies[bodies.length - 1];
    if (reply === undefined) throw new Error('unexpected extra request');
    if (typeof reply === 'number') return new Response('{}', { status: reply });
    const encoder = new TextEncoder(); let i = 0;
    return new Response(new ReadableStream({ pull(c) { const next = reply[i++]; if (next === undefined) c.close(); else if (next === 'drop') c.error(new TypeError('terminated')); else c.enqueue(encoder.encode(`data: ${JSON.stringify(next)}\n\n`)); } }));
  }) as typeof fetch;
  let failure: Error | undefined;
  try { await chat({ context: { goal: null, messages: [{ role: 'user', content: 'Was kostet eine Website?' }], locale: 'de' } }, 'sid', new AbortController().signal, (event, data) => events.push([event, data as Record<string, unknown>])); }
  catch (error) { failure = error as Error; } finally { globalThis.fetch = original; console.warn = warn; }
  // What the visitor ends up reading: a reset clears what came before it.
  let text = ''; for (const [event, data] of events) { if (event === 'delta') text += data.text; if (event === 'reset') text = ''; }
  return { text, failure, bodies, logs, names: events.map(e => e[0]), tools: events.filter(e => e[0] === 'tool').map(e => e[1].name) };
}

test('an action the site does not have, or with wrong details, is ignored and the answer goes on', async () => {
  for (const call of [acts('open_calculator'), acts('navigate_to_page', { pageId: 'no-such-page' }), acts('open_ai_audit', { url: 'https://evil.test' })]) {
    const r = await turn([says('Eine profession'), call, says('elle Website ab 199 KM.')]);
    assert.equal(r.failure, undefined); assert.equal(r.text, 'Eine professionelle Website ab 199 KM.');
    assert.deepEqual(r.tools, []); assert.equal(r.names.at(-1), 'done'); assert.equal(r.bodies.length, 1);
    assert.match(r.logs.join(), /concierge_action_ignored/); assert.doesNotMatch(r.logs.join(), /open_calculator|evil|no-such/);
  }
});
test('a valid action next to an ignored one still runs', async () => {
  const r = await turn([acts('open_calculator'), acts('open_ai_audit')]);
  assert.equal(r.failure, undefined); assert.deepEqual(r.tools, ['open_ai_audit']); assert.deepEqual(r.names, ['tool', 'done']);
});
test('only an unknown action and no words: asked once more, without actions', async () => {
  const r = await turn([acts('open_calculator')], [says('Ab 199 KM.')]);
  assert.equal(r.failure, undefined); assert.equal(r.text, 'Ab 199 KM.'); assert.ok(r.bodies[0].tools); assert.equal(r.bodies[1].tools, undefined);
});
test('a connection that drops mid-word starts the answer again, once', async () => {
  for (const cut of [broken, 'drop'] as Chunk[]) {
    const r = await turn([says('Eine profession'), cut], [says('Eine Landingpage kostet 199 KM.')]);
    assert.equal(r.failure, undefined); assert.equal(r.text, 'Eine Landingpage kostet 199 KM.');
    assert.deepEqual(r.names, ['delta', 'reset', 'delta', 'done']); assert.match(r.logs.join(), /concierge_answer_interrupted/);
  }
  const early = await turn([broken], [says('Ab 199 KM.')]); assert.deepEqual(early.names, ['delta', 'done']);
  const status = await turn(503, [says('Ab 199 KM.')]); assert.equal(status.text, 'Ab 199 KM.');
});
test('it gives up after the second failure, and never repeats an action or a refused request', async () => {
  const twice = await turn([says('Eine'), broken], [says('Eine'), broken]); assert.ok(twice.failure); assert.equal(twice.bodies.length, 2);
  const acted = await turn([acts('open_ai_audit'), broken]); assert.ok(acted.failure); assert.equal(acted.bodies.length, 1);
  const busy = await turn(429); assert.ok(busy.failure); assert.equal(busy.bodies.length, 1);
  const refused = await turn(400); assert.ok(refused.failure); assert.equal(refused.bodies.length, 1);
});
test('both chats clear a restarted answer', () => {
  for (const file of ['chat.ts', 'main.ts']) assert.match(readFileSync(`concierge/client/${file}`, 'utf8'), /event==='reset'/, file);
});
