// Answer Signal: choosing a question lights the X along both diagonals (--sx), then draws one silver hairline from
// the crossing to the line that answers it (--ln). The answer itself never moves, changes or hides.
// Motion off (reduced motion, pause, hidden tab) shows the final state at once. Repeating a question does not replay.
import {readMotion,canAnimate,onMotionChange} from './motion-policy';
import {toBox,crossing,hairline} from './signal-math';

const DURATION=600;
const ease=(t:number)=>1-Math.pow(1-t,3);

export function mountSignalReveal(signal:AbortSignal){
 const stage=document.querySelector<HTMLElement>('[data-signal-ask]');
 const mark=stage?.querySelector<SVGSVGElement>('[data-signal-x]');
 const line=stage?.querySelector<SVGLineElement>('.signal-line line'),dot=stage?.querySelector<SVGCircleElement>('.signal-line circle');
 if(!stage||!mark||!line||!dot)return;
 let raf=0,start=0,progress=Number(stage.dataset.progress)||0,target:HTMLElement|null=null;

 function paint(p:number){
  progress=p;
  stage!.style.setProperty('--sx',String(Math.min(1,p/.6)));
  stage!.style.setProperty('--ln',String(Math.max(0,(p-.55)/.45)));
  stage!.dataset.progress=p>=1?'1':p.toFixed(2);
 }
 // Geometry is read here only: on selection and when the stage or the answer changes size (German wrapping, zoom).
 function measure(){
  if(!target)return;
  const s=stage!.getBoundingClientRect(),x=toBox(mark!.getBoundingClientRect()),t=toBox(target.getBoundingClientRect());
  const local=(b:{x:number;y:number;w:number;h:number})=>({x:b.x-s.left,y:b.y-s.top,w:b.w,h:b.h});
  const h=hairline(crossing(local(x)),local(t));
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
 function select(question:HTMLAnchorElement){
  const next=document.getElementById(question.getAttribute('aria-controls')||'');
  if(!next)return;
  const repeat=target===next&&progress>=1;
  stage!.querySelectorAll('[data-signal-question]').forEach(q=>q.removeAttribute('aria-current'));
  question.setAttribute('aria-current','true');
  document.querySelectorAll('.is-signal-target').forEach(n=>n.classList.remove('is-signal-target'));
  target=next;target.classList.add('is-signal-target');
  const animate=canAnimate(readMotion());
  target.scrollIntoView({block:'center',behavior:animate?'smooth':'instant'});
  target.focus({preventScroll:true});
  measure();
  if(repeat||!animate){finish();return;}
  if(raf)cancelAnimationFrame(raf);
  start=0;paint(0);raf=requestAnimationFrame(frame);
 }
 stage.dataset.ready='1';
 stage.querySelectorAll<HTMLAnchorElement>('[data-signal-question]').forEach(q=>q.addEventListener('click',e=>{e.preventDefault();select(q);},{signal}));
 const sizes=new ResizeObserver(()=>measure());
 sizes.observe(stage);stage.querySelectorAll('[id]').forEach(n=>sizes.observe(n));
 // Turning motion off (or pausing, or leaving the tab) mid-reveal jumps to the end instead of animating on.
 onMotionChange(motion=>{if(raf&&!canAnimate(motion))finish();},signal);
 signal.addEventListener('abort',()=>{if(raf)cancelAnimationFrame(raf);raf=0;sizes.disconnect();},{once:true});
}
