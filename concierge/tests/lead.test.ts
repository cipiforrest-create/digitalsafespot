import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { randomUUID } from 'node:crypto';
import lead from '../server/lead';
import { campaignLine } from '../server/enquiry-format';
import { setMailTransport } from '../server/mail';
import { chat } from '../server/gemini';
import { sign,type Request,type Response } from '../server/http';
function request(body:unknown,sid:string=randomUUID(),ip='127.0.0.1'):Request{return{method:'POST',headers:{host:'qa.example',origin:'https://qa.example','content-type':'application/json',cookie:`dx_concierge=${sign({sid,exp:Date.now()+60000,audience:'qa.example'})}`},body,socket:{remoteAddress:ip}} as Request;}
async function invoke(body:unknown,sid?:string,ip?:string){let output='';const res=Object.assign(new EventEmitter(),{statusCode:200,setHeader:()=>undefined,end:(value:string)=>{output=value;}}) as unknown as Response;await lead(request(body,sid,ip),res);return{status:res.statusCode,body:JSON.parse(output)};}
const base=()=>({source:'AI Concierge',submissionId:randomUUID(),company:'QA business',businessWebsite:'https://example.com',name:'QA only',email:'qa@example.com',goal:null,summary:'Synthetic test; do not contact.',recommendedService:'',auditStatus:'not_started',consent:true,website:''});
test('lead consent, unconfigured transport, honeypot, duplicate retries and changed payload',async(t)=>{
  process.env.CONCIERGE_SESSION_SECRET='unit-test-session-secret-'.repeat(3);delete process.env.N8N_WEBHOOK_URL;delete process.env.SMTP_USER;delete process.env.SMTP_PASSWORD;
  assert.equal((await invoke(base())).status,503);assert.equal((await invoke({...base(),consent:false})).status,400);assert.equal((await invoke({...base(),website:'spam'})).status,200);
  process.env.N8N_WEBHOOK_URL='https://automation.example/webhook';let sends=0;
  t.mock.method(globalThis,'fetch',async(_url:unknown,init:RequestInit)=>{sends++;const forwarded=JSON.parse(init.body as string);assert.equal(forwarded.businessWebsite,'https://example.com');assert.equal(forwarded.website,'');assert.equal(new Headers(init.headers).get('Idempotency-Key'),forwarded.submissionId);assert.equal(forwarded.audio,undefined);return new globalThis.Response('{}',{status:200});});
  const sid=randomUUID(),payload=base();const replies=await Promise.all([invoke(payload,sid),invoke(payload,sid)]);assert.equal(sends,1);assert.equal(replies[0].body.status,'webhook_accepted');assert.equal((await invoke(payload,sid)).status,200);assert.equal(sends,1);assert.equal((await invoke({...payload,summary:'Changed'},sid)).status,409);
});
test('phone and campaign data reach the webhook, and never block or duplicate an enquiry',async(t)=>{
  process.env.N8N_WEBHOOK_URL='https://automation.example/webhook';const bodies:Record<string,unknown>[]=[],ip='127.0.0.2'; // own rate-limit bucket
  t.mock.method(globalThis,'fetch',async(_url:unknown,init:RequestInit)=>{bodies.push(JSON.parse(init.body as string));return new globalThis.Response('{}',{status:200});});
  const sid=randomUUID(),payload={...base(),phone:'+387 61 123 456',tracking:{event_id:'generate_lead.1234',consent:'all',page:'https://qa.example/',attribution:{gclid:'G1',utm_source:'google'}}};
  assert.equal((await invoke(payload,sid,ip)).status,200);assert.equal(bodies[0].phone,'+387 61 123 456');assert.deepEqual(bodies[0].tracking,payload.tracking);
  assert.equal((await invoke({...payload,tracking:{...payload.tracking,fbp:'fb.1.1.2'}},sid,ip)).status,200,'a retry with fresher tracking is the same enquiry');assert.equal(bodies.length,1);
  assert.equal((await invoke({...base(),tracking:{event_id:5}},undefined,ip)).status,200,'broken tracking is dropped, the lead is not');assert.equal(bodies[1].tracking,undefined);
  assert.equal(campaignLine(payload.tracking),'Izvor posjete: google · klik s oglasa ili objave: Google Ads');assert.equal(campaignLine(undefined),'');
});
test('webhook errors are retryable and are never reported as delivered',async(t)=>{
  process.env.N8N_WEBHOOK_URL='https://automation.example/webhook';t.mock.method(globalThis,'fetch',async()=>new globalThis.Response('',{status:503}));assert.equal((await invoke(base())).status,502);
});
test('visitor report copies are disabled by default',async(t)=>{
  delete process.env.DX_VISITOR_COPY;delete process.env.N8N_WEBHOOK_URL;process.env.SMTP_USER='owner@gmail.example';process.env.SMTP_PASSWORD='unit test';
  let sends=0;t.after(setMailTransport(async()=>{sends++;}));
  const sid=randomUUID(),payload=base();const audit={url:'https://example.com/',finalUrl:'https://example.com/',checkedAt:new Date().toISOString(),limitations:[],checks:[]};
  const {signAudit}=await import('../server/audit');const response=await invoke({...payload,auditStatus:'completed',audit:{result:audit,signature:signAudit(audit,sid)}},sid);
  assert.equal(response.status,200);assert.equal(response.body.report,true);assert.equal(sends,1);delete process.env.SMTP_USER;delete process.env.SMTP_PASSWORD;
});
test('signed tool acknowledgements reject cross-session replay and altered context',async()=>{
  process.env.GEMINI_API_KEY='synthetic-unit-test';const continuation=sign({sid:'session-a',exp:Date.now()+10000,hash:'invalid-context',contents:[],calls:[],rounds:1});
  await assert.rejects(chat({context:{goal:null,messages:[{role:'user',content:'Hello'}]},continuation,results:[]},'session-b',AbortSignal.timeout(500),()=>undefined),/send your message/);
  await assert.rejects(chat({context:{goal:null,messages:[{role:'user',content:'Hello'}]},continuation,results:[]},'session-a',AbortSignal.timeout(500),()=>undefined),/send your message/);
});
