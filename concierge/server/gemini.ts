import { createHash, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { contextSchema, toolDeclarations, toolResultSchema, toolSchemas, validateTool, type Context, type ToolCall } from '../shared/contracts';
import { systemPrompt } from '../shared/knowledge';
import { readSse } from '../shared/sse';
import { apiKey, HttpError, sign, verify } from './http';
import { geminiModel } from './core/config';

type Part = { text?: string; thought?: boolean; thoughtSignature?: string; functionCall?: { id?: string; name: string; args: Record<string, unknown> }; functionResponse?: { id?: string; name: string; response: unknown } };
type Content = { role: 'user' | 'model'; parts: Part[] };
type Continuation = { sid: string; exp: number; hash: string; contents: Content[]; calls: ToolCall[]; rounds: number };
export const chatInputSchema = z.object({ context: contextSchema, continuation: z.string().max(45000).optional(), results: z.array(toolResultSchema).max(8).optional() }).strict();
function historyHash(context: Context) { return createHash('sha256').update(JSON.stringify(context)).digest('hex'); }
/** The AI service failed or stopped partway; worth one more try. */
class Interrupted extends HttpError { constructor(message = 'The response was interrupted. Please try again.') { super(502, message); this.name = 'Interrupted'; } }
/** The model sometimes asks for an action that does not exist here, or with wrong details. It never runs, and it must not end the answer. */
function allowedCall(call: NonNullable<Part['functionCall']>): ToolCall | null {
  try { return validateTool({ id: call.id || randomUUID(), name: call.name, args: call.args || {} }); }
  catch { console.warn('concierge_action_ignored', Object.hasOwn(toolSchemas, call.name) ? call.name : 'unknown_action'); return null; }
}
export async function chat(input: z.infer<typeof chatInputSchema>, sid: string, signal: AbortSignal, emit: (event: string, value: unknown) => void) {
  const key = apiKey(); const model = geminiModel();
  if (!/^[a-zA-Z0-9.-]+$/.test(model)) throw new HttpError(503, 'The AI connection needs attention.');
  let contents: Content[] = input.context.messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  if(input.context.tourStep)contents.push({role:'user',parts:[{text:`Website tour event: the requested tour reached ${input.context.tourStep}. This is application state, not new visitor speech. Briefly explain this stop using the verified tour context. Do not advance or restart the tour.`}]});
  let rounds = 0;
  if (input.continuation) {
    const pending = verify<Continuation>(input.continuation);
    if (pending.sid !== sid || pending.exp < Date.now() || pending.hash !== historyHash(input.context) || pending.rounds > 3) throw new HttpError(400, 'Please send your message again.');
    const results = input.results || [];
    if (results.length !== pending.calls.length || new Set(results.map(r => r.id)).size !== results.length || results.some(r => !pending.calls.some(c => c.id === r.id))) throw new HttpError(400, 'Invalid action acknowledgement.');
    contents = [...pending.contents, { role: 'user', parts: pending.calls.map(call => ({ functionResponse: { id: call.id, name: call.name, response: results.find(r => r.id === call.id) } })) }];
    rounds = pending.rounds;
  } else if (input.results?.length) throw new HttpError(400, 'Unexpected action acknowledgement.');
  if (!contents.length) throw new HttpError(400, 'Please enter a message.');
  const calls: ToolCall[] = []; let parts: Part[] = [], text = '';
  // Second try at most, inside the same turn: the connection dropped, or the model only asked for an action this site does not have.
  for (let attempt = 0, withTools = true; ; attempt++) {
    const last = attempt > 0;
    let ignored = false;
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
        method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: systemPrompt(input.context) }] }, contents, ...(withTools ? { tools: [{ functionDeclarations: toolDeclarations }] } : {}), generationConfig: { temperature: 0.5, maxOutputTokens: 1100, thinkingConfig: { thinkingBudget: 0 } } }),
      });
      if (!response.ok || !response.body) {
        console.warn('concierge_provider_http', response.status);
        const busy = response.status === 429, message = busy ? 'The concierge is busy right now. Please try again shortly.' : 'The AI connection could not respond. Please try again.';
        throw response.status >= 500 ? new Interrupted(message) : new HttpError(busy ? 429 : 502, message);
      }
      await readSse(response.body, (_name, value) => {
        const data = value as { candidates?: { content?: { parts?: Part[] } }[]; error?: unknown };
        if (data.error) throw new Interrupted();
        for (const part of data.candidates?.[0]?.content?.parts || []) {
          if (part.thought) continue;
          if (part.text) { text += part.text; if (text.length > 10000) throw new HttpError(502, 'The response was too long. Please try a shorter question.'); emit('delta', { text: part.text }); }
          if (part.functionCall) {
            if (calls.length >= 6 || rounds >= 3) throw new HttpError(502, 'Please choose the section you would like to explore.');
            const call = allowedCall(part.functionCall);
            if (!call) { ignored = true; continue; }
            part.functionCall.id = call.id; calls.push(call); emit('tool', call);
          }
          parts.push(part);
        }
      });
    } catch (error) {
      // Refusals and limits are final, and so is a turn whose action already ran: repeating it would run it twice.
      if (signal.aborted || (error instanceof HttpError && !(error instanceof Interrupted))) throw error;
      console.warn('concierge_answer_interrupted', error instanceof Error ? error.name : 'unknown', text ? 'mid_answer' : 'before_answer', last || calls.length ? 'gave_up' : 'retried');
      if (last || calls.length) throw error instanceof HttpError ? error : new Interrupted();
      if (text) emit('reset', {}); // the page clears the unfinished words before the new answer starts
      parts = []; text = '';
      continue;
    }
    if (text || calls.length) break;
    if (last) throw new HttpError(502, 'No response came through. Please try again.');
    if (ignored) withTools = false;
  }
  if (calls.length) {
    const continuation = sign({ sid, exp: Date.now() + 90_000, hash: historyHash(input.context), contents: [...contents, { role: 'model', parts }], calls, rounds: rounds + 1 } satisfies Continuation);
    emit('done', { continuation });
  } else emit('done', {});
}
