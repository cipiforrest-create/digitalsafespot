import {text,track} from './dom';
import {ui,pageLanguage} from './page-language';
import {runChatTurn,type ActionCommand} from './session';
import {renderMessage} from './messages';
import {renderActionCard,applyExecutionStatus} from './action-card';
import {voiceLabel} from './voice-state';
import {publicError} from '../shared/public-error';
import type {VoiceSession} from './voice';
import {readSse} from '../shared/sse';
import {isLeadRequest,detectControl} from '../shared/lead-intent';
import type {Context,Message,ToolCall,ToolResult} from '../shared/contracts';
import type {ActionCard} from '../shared/chat-action';
import {post} from './dom';
// Compact conversation for pages without the full Concierge. Same server, same voice session, same confirmation card;
// it only leaves out page navigation and tours, which those pages do not support.
const css=`
.panel{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));display:flex;flex-direction:column;width:min(400px,calc(100vw - 24px));height:min(620px,calc(100dvh - 40px));box-sizing:border-box;border:1px solid #ffffff38;border-radius:20px;background:#0c0e11;color:#f2f2ee;font-size:15px;line-height:1.5;box-shadow:0 20px 70px #000c;overflow:hidden}
.panel[hidden],.panel [hidden]{display:none!important}
header{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 18px;border-bottom:1px solid #ffffff1f}
header div{flex:1;min-width:0}h2{margin:0;font-size:17px;font-weight:650}#status{margin:2px 0 0;font-size:13px;color:#b9bebd}
button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,textarea:focus-visible,a:focus-visible{outline:2px solid #9fc4ff;outline-offset:2px}
.icon{width:42px;height:42px;border:1px solid #ffffff2e;border-radius:50%;background:none;font-size:20px;line-height:1}
.log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 18px;display:flex;flex-direction:column;gap:12px}
.message{max-width:88%;align-self:flex-start;padding:10px 13px;border-radius:14px;background:#1a1e22;overflow-wrap:anywhere}
.message[data-role=user]{align-self:flex-end;background:#e9ebe8;color:#111315}
.message strong{display:block}.message span strong{display:inline}.message p,.message ul{margin:6px 0 0}.message ul{padding-left:18px}
.action-card-controls{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.button{min-height:42px;padding:8px 14px;border:1px solid #ffffff52;border-radius:9px;background:none}.button.primary,.send{background:#f1f1ec;color:#111315;border-color:#f1f1ec}
form{display:flex;gap:8px;align-items:flex-end;padding:12px;border-top:1px solid #ffffff1f}
textarea{flex:1;min-width:0;box-sizing:border-box;height:46px;max-height:120px;padding:11px 12px;border:1px solid #ffffff3d;border-radius:11px;background:#15181b;color:inherit;font:inherit;font-size:16px;line-height:1.4;resize:none}
textarea::placeholder{color:#a4aaa9}.send,.mic{flex:none;width:46px;height:46px;border:1px solid #ffffff3d;border-radius:11px;font-size:19px}.mic{background:none;display:grid;place-items:center}.mic[aria-pressed=true]{background:#8f2323;border-color:#d97777}.send:disabled{opacity:.5}
.foot{margin:0;padding:0 14px 12px;font-size:12px;color:#a9afae}.foot a{color:inherit}
@media(max-width:760px){.panel{right:12px;bottom:calc(12px + env(safe-area-inset-bottom));height:min(640px,calc(100dvh - 24px))}}`;
const mic='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
export function mountChat(root:ShadowRoot,launcher:HTMLElement){
 const messages:Message[]=[];let busy=false,voice:VoiceSession|null=null,starting=false,card:HTMLElement|null=null,controller:AbortController|null=null,greeted=false,enquiry:''|'live'|'done'='';
 const drafts:Partial<Record<Message['role'],{node:HTMLElement;value:string}>>={};
 const prefix=pageLanguage()==='bs'?'':`/${pageLanguage()}`;
 const style=text('style',css),panel=text('section','','panel');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label',ui('Razgovor s AI asistentom','Conversation with the AI assistant','Gespräch mit dem KI-Assistenten'));
 const head=text('header',''),title=text('div',''),status=text('p',ui('Tu smo da pomognemo','Here to help','Wir helfen gerne'));status.id='status';status.setAttribute('role','status');title.append(text('h2','Digital X AI'),status);
 const close=text('button','×','icon');close.type='button';close.setAttribute('aria-label',ui('Zatvorite chat','Close chat','Chat schließen'));head.append(title,close);
 const log=text('div','','log');log.setAttribute('role','log');log.setAttribute('aria-live','polite');
 const form=document.createElement('form'),input=document.createElement('textarea'),talk=text('button','','mic'),send=text('button','→','send');
 input.rows=1;input.maxLength=2000;input.placeholder=ui('Napišite poruku…','Write a message…','Nachricht schreiben…');input.setAttribute('aria-label',ui('Vaša poruka','Your message','Ihre Nachricht'));
 talk.type='button';talk.innerHTML=mic;send.type='submit';send.setAttribute('aria-label',ui('Pošaljite poruku','Send message','Nachricht senden'));form.append(input,talk,send);
 const foot=text('p','','foot'),privacy=text('a',ui('Politika privatnosti','Privacy policy','Datenschutz'));privacy.href=`${prefix}/privatnost.html`;foot.append(ui('AI može pogriješiti. ','AI can make mistakes. ','KI kann Fehler machen. '),privacy);
 panel.append(head,log,form,foot);root.append(style,panel);
 const setStatus=(value:string)=>{status.textContent=value;};
 const scroll=()=>{log.scrollTop=log.scrollHeight;};
 const add=(role:Message['role'],value:string)=>{const node=text('div','','message'),body=text('span','');node.dataset.role=role;renderMessage(body,value);node.append(body);log.append(node);scroll();return body;};
 const context=():Context=>{let recent=messages.slice(-16).map(m=>({...m,content:m.content.slice(0,2000)}));while(recent.reduce((n,m)=>n+m.content.length,0)>12000)recent=recent.slice(1);return{goal:null,messages:recent,pageId:'home',locale:pageLanguage()};};
 const talkState=(on:boolean)=>{talk.setAttribute('aria-pressed',String(on));talk.setAttribute('aria-label',on?ui('Prekinite glasovni razgovor','End voice conversation','Sprachgespräch beenden'):ui('Razgovarajte glasom','Talk by voice','Per Sprache sprechen'));};talkState(false);
 function onCard(next:ActionCard){
  card=renderActionCard(log,next,{onCommand:command=>void turn('',command)},card);scroll();
  if(next.capability==='lead.create'&&next.state==='succeeded'){const field=(key:string)=>next.fields.find(f=>f.key===key)?.value;void window.DXTracking?.trackLead({formSource:'ai_concierge_chat',leadSource:'website',email:field('contactEmail'),phone:field('phone'),name:field('contactName'),eventId:`generate_lead.${next.executionId||crypto.randomUUID()}`}).catch(()=>undefined);}
  const shown=card,finished=next.state==='succeeded'||next.state==='cancelled';enquiry=finished?'done':'live';if(finished)card=null;return shown;
 }
 const auditLink=()=>{const link=text('a',ui('Otvorite besplatnu provjeru stranice','Open the free website check','Kostenlose Website-Prüfung öffnen'));link.href=`${prefix}/`;link.style.color='inherit';const row=text('div','','message');row.append(link);log.append(row);scroll();};
 // Questions use the same conversation path as the full Concierge; only enquiries go through the confirmation card.
 const isEnquiry=(value:string,command?:ActionCommand)=>Boolean(command)||enquiry==='live'||isLeadRequest(value)||(enquiry==='done'&&detectControl(value)==='status');
 async function answerQuestion(signal:AbortSignal,say:(chunk:string)=>void,restart:()=>()=>void){
  const input=context();let continuation:string|undefined,results:ToolResult[]=[];
  for(let round=0;round<4;round++){
   const clearRound=restart();
   const response=await post('/api/concierge/chat',{context:input,...(continuation?{continuation,results}:{})},signal);
   if(!response.body)throw new Error('empty');results=[];continuation=undefined;
   await readSse(response.body,async(event,data)=>{
    if(signal.aborted)return;
    if(event==='delta')say((data as {text:string}).text);
    if(event==='reset')clearRound(); // the connection dropped; the answer starts again
    if(event==='tool'){const call=data as ToolCall,audit=call.name==='open_ai_audit';if(audit)auditLink();results.push({id:call.id,status:audit?'applied':'rejected',detail:audit?'A link to the free website check is shown.':'This page has no navigation or tour. Answer in words and name the page the visitor can open.'});}
    if(event==='done')continuation=(data as {continuation?:string}).continuation;
    if(event==='error')throw new Error('interrupted');
   });
   if(!continuation)return;
  }
 }
 async function turn(value:string,command?:ActionCommand){
  if(busy||(!value&&!command))return;
  if(voice?.connected&&!command){if(voice.sendText(value)){messages.push({role:'user',content:value});add('user',value);input.value='';}return;}
  busy=true;send.disabled=true;setStatus(voiceLabel('thinking'));
  if(value){messages.push({role:'user',content:value});add('user',value);input.value='';}
  const run=controller=new AbortController();let answer='',node:HTMLElement|null=null,shown:HTMLElement|null=null;
  try{
   await post('/api/concierge/session',{mode:'text',context:context()},run.signal);
   const say=(chunk:string)=>{answer+=chunk;node||=add('assistant','');renderMessage(node,answer);scroll();};
   if(!isEnquiry(value,command))await answerQuestion(run.signal,say,()=>{const before=answer;return()=>{answer=before;if(node)renderMessage(node,answer);};});
   else await runChatTurn(context(),{signal:run.signal,onDelta:say,
    onAction:action=>{if(action.type==='recommend')say(`\n${action.reason}`);if(action.type==='open_audit')auditLink();},
    onSolution:solution=>{say(`${answer?'\n\n':''}${solution.diagnosis}\n${solution.nextAction}`);},
    onActionCard:next=>{shown=onCard(next);},onExecutionStatus:next=>applyExecutionStatus(card,next)},command);
   if((shown as HTMLElement|null)?.isConnected){log.append(shown!);scroll();}
   if(answer)messages.push({role:'assistant',content:answer});else if(!shown)throw new Error('empty');
   setStatus(ui('Tu smo da pomognemo','Here to help','Wir helfen gerne'));
  }catch{
   if(!run.signal.aborted){setStatus(ui('Odgovor nije stigao. Pokušajte ponovo.','No answer arrived. Please try again.','Es kam keine Antwort an. Bitte erneut versuchen.'));if(value){messages.pop();input.value=value;}}
  }finally{if(controller===run){busy=false;send.disabled=false;}}
 }
 function transcript(role:Message['role'],value:string,done=false){
  if(value){const draft=drafts[role]||={node:add(role,''),value:''};draft.value+=value;renderMessage(draft.node,draft.value);scroll();}
  if(done&&drafts[role]){messages.push({role,content:drafts[role]!.value});delete drafts[role];}
 }
 function stopVoice(){const live=voice;voice=null;transcript('user','',true);transcript('assistant','',true);live?.stop();talkState(false);}
 async function startVoice(){
  if(starting||busy)return;starting=true;talkState(true);track('concierge_voice_start');
  try{const {VoiceSession}=await import('./voice');
   const live=new VoiceSession({state:state=>{if(voice===live)setStatus(voiceLabel(state));},error:value=>{if(voice===live){stopVoice();setStatus(publicError(value,pageLanguage()));}},notice:setStatus,transcript,
    tool:async call=>['end_voice_session','start_text_mode'].includes(call.name)?(setTimeout(stopVoice,900),{id:call.id,status:'applied',detail:'Voice ends.'}):{id:call.id,status:'rejected',detail:'This page has no navigation or tour. Answer in words and name the page the visitor can open.'},analysers:()=>undefined});
   voice=live;await live.start(context());
  }catch{stopVoice();setStatus(ui('Glas trenutno nije dostupan. Nastavite pisanjem.','Voice is unavailable right now. You can type instead.','Sprache ist derzeit nicht verfügbar. Bitte schreiben Sie.'));}finally{starting=false;}
 }
 const hide=()=>{controller?.abort();busy=false;send.disabled=false;stopVoice();panel.hidden=true;launcher.hidden=false;launcher.focus({preventScroll:true});};
 talk.addEventListener('click',()=>{if(voice){stopVoice();setStatus(voiceLabel('idle'));}else void startVoice();});
 close.addEventListener('click',hide);form.addEventListener('submit',event=>{event.preventDefault();void turn(input.value.trim());});
 panel.addEventListener('keydown',event=>{event.stopPropagation();if(event.key==='Escape')hide();if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&event.target===input){event.preventDefault();form.requestSubmit();}});
 window.addEventListener('pagehide',()=>{controller?.abort();stopVoice();});
 return{open(){panel.hidden=false;launcher.hidden=true;if(!greeted){greeted=true;add('assistant',ui('Pozdrav! Ja sam Digital X AI asistent. Kako vam mogu pomoći?','Hello! I am the Digital X AI assistant. How can I help you?','Hallo! Ich bin der KI-Assistent von Digital X. Wie kann ich Ihnen helfen?'));}input.focus({preventScroll:true});track('concierge_chat_launcher');}};
}
