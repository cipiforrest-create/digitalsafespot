// Answer Signal (SEO hero): a question draws one silver hairline from the crossing of the marble X to the answer
// that replies to it, and the crossing flares (--sx); the line itself is --ln. Answers never change text.
// The first answer reveals once when the hero comes into view. Motion off (reduced motion, pause, hidden tab)
// shows the end state at once. Without scripts the questions are plain links and both answers stay visible.
import {readMotion,canAnimate,onMotionChange} from './motion-policy';
import {crossingAt,hairline} from './signal-math';

const DURATION=900;
const ease=(t:number)=>1-Math.pow(1-t,3);

export function mountSignalReveal(signal:AbortSignal){
 const stage=document.querySelector<HTMLElement>('[data-signal-ask]');
 const mark=stage?.querySelector<HTMLElement>('[data-signal-x]');
 const line=stage?.querySelector<SVGLineElement>('.signal-line line'),dot=stage?.querySelector<SVGCircleElement>('.signal-line circle');
 if(!stage||!mark||!line||!dot)return;
 const [cx,cy]=(mark.dataset.crossing||'.5,.5').split(',').map(Number);
 const questions=[...stage.querySelectorAll<HTMLAnchorElement>('[data-signal-question]')];
 const panelOf=(q:HTMLAnchorElement)=>document.getElementById(q.getAttribute('aria-controls')||'');
 let raf=0,start=0,progress=0,target:HTMLElement|null=null;

 function paint(p:number){
  progress=p;
  stage!.style.setProperty('--sx',String(Math.min(1,p/.45)));
  stage!.style.setProperty('--ln',String(Math.max(0,(p-.3)/.7)));
  stage!.dataset.progress=p>=1?'1':p.toFixed(2);
 }
 // The line ends at the answer's first line (its price, when there is one).
 const anchorOf=(panel:HTMLElement)=>panel.querySelector<HTMLElement>('.signal-price,.signal-list li')||panel;
 // Geometry is read only on selection and when a size changes (image load, German wrapping, zoom).
 function measure(){
  if(!target||target.hidden)return;
  const s=stage!.getBoundingClientRect();
  const local=(r:DOMRect)=>({x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height});
  const h=hairline(crossingAt(local(mark!.getBoundingClientRect()),cx,cy),local(anchorOf(target).getBoundingClientRect()));
  line!.setAttribute('x1',String(h.x1));line!.setAttribute('y1',String(h.y1));line!.setAttribute('x2',String(h.x2));line!.setAttribute('y2',String(h.y2));
  dot!.setAttribute('cx',String(h.x2));dot!.setAttribute('cy',String(h.y2));
  stage!.dataset.endY=String(Math.round(h.y2+s.top+scrollY));
 }
 function finish(){if(raf)cancelAnimationFrame(raf);raf=0;paint(1);}
 function frame(now:number){
  if(!start)start=now;
  const t=Math.min(1,(now-start)/DURATION);
  paint(ease(t));
  raf=t<1?requestAnimationFrame(frame):0;
 }
 function show(question:HTMLAnchorElement){
  const next=panelOf(question);if(!next)return null;
  questions.forEach(q=>{const on=q===question;q.setAttribute('aria-current',String(on));const p=panelOf(q);if(p)p.hidden=!on;});
  document.querySelectorAll('.is-signal-target').forEach(n=>n.classList.remove('is-signal-target'));
  next.classList.add('is-signal-target');
  const repeat=target===next&&progress>=1;target=next;measure();
  if(repeat||!canAnimate(readMotion()))finish();
  else{if(raf)cancelAnimationFrame(raf);start=0;paint(0);raf=requestAnimationFrame(frame);}
  return next;
 }
 function select(question:HTMLAnchorElement){
  const next=show(question);if(!next)return;
  // Scroll only when the answer's first line is off screen, and then as little as possible.
  const r=anchorOf(next).getBoundingClientRect();
  if(r.top<0||r.bottom>innerHeight)next.scrollIntoView({block:'nearest',behavior:canAnimate(readMotion())?'smooth':'instant'});
  next.focus({preventScroll:true});
 }
 questions.forEach(q=>q.addEventListener('click',e=>{e.preventDefault();select(q);},{signal}));
 // Once scripts run only one answer shows; the first question is chosen and reveals when the hero is in view.
 questions.slice(1).forEach(q=>{const p=panelOf(q);if(p)p.hidden=true;});
 const first=questions[0];
 if(first){first.setAttribute('aria-current','true');const p=panelOf(first);if(p){target=p;p.classList.add('is-signal-target');}}
 const seen=new IntersectionObserver(entries=>{if(first&&progress===0&&entries.some(e=>e.isIntersecting)){seen.disconnect();show(first);}},{threshold:.35});
 seen.observe(stage);
 const sizes=new ResizeObserver(()=>measure());
 sizes.observe(stage);sizes.observe(mark);stage.querySelectorAll('[data-signal-panel]').forEach(n=>sizes.observe(n));
 mark.addEventListener('load',measure,{signal});
 // Turning motion off (or pausing, or leaving the tab) mid-reveal jumps to the end instead of animating on.
 onMotionChange(motion=>{if(raf&&!canAnimate(motion))finish();},signal);
 stage.dataset.ready='1';
 signal.addEventListener('abort',()=>{if(raf)cancelAnimationFrame(raf);raf=0;sizes.disconnect();seen.disconnect();},{once:true});
}
