import {ui} from './page-language';
import {mountCinemaStory} from './cinema-story';
import {mountCinematic} from './cinematic';
import {mountAmbient} from './ambient';
import {mountDemo} from './demo';
import {mountXStage} from './x-stage';
import {setPaused} from './motion-policy';
import {mountSignalReveal} from './signal-reveal';
import {mountStudio} from './studio';
import {mountCoreStones} from './core-stones';
import {mountShop} from './shop';
import {mountFlight} from './flight';
export const exampleIds=['hotel','watch','penthouse','kodent','perfume','sneakers','dentist','deepsea','vanta'] as const;
let dispose=()=>{};
export function selectShowcase(id:string){if(!exampleIds.includes(id as typeof exampleIds[number]))return false;const button=document.querySelector<HTMLButtonElement>(`[data-showcase="${id}"]`);if(!button)return false;button.click();return true;}
export function seekFilm(chapter:number){const section=document.querySelector<HTMLElement>('[data-sequence]');if(!section||!Number.isInteger(chapter)||chapter<0||chapter>5)return false;section.dispatchEvent(new CustomEvent('concierge:film-seek',{detail:chapter/5}));return true;}
export function mountEffects(){
 dispose();const controller=new AbortController(),{signal}=controller;dispose=()=>controller.abort();
 mountAmbient(signal);mountSignalReveal(signal);mountDemo(signal);mountXStage(signal);const flight=document.querySelector<HTMLElement>('[data-flight]');if(flight)mountFlight(flight,signal);const cinema=document.querySelector<HTMLElement>('[data-cinema-story]');if(cinema)mountCinemaStory(cinema,signal);const sequence=document.querySelector<HTMLElement>('[data-sequence]');if(sequence)mountCinematic(sequence,signal);
 const cases = document.querySelectorAll('#radovi .case');
 if (cases.length) {
  const reveal = new IntersectionObserver(entries => {
   for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('arrived');
    reveal.unobserve(entry.target);
   }
  }, {threshold: 0.12});
  cases.forEach(card => reveal.observe(card));
  signal.addEventListener('abort', () => reveal.disconnect(), {once:true});
 }
 // Showcase buttons are ARIA tabs (aria-selected); the discipline buttons are toggle buttons (aria-pressed).
 for(const kind of ['showcase','system'])document.querySelectorAll<HTMLButtonElement>(`[data-${kind}]`).forEach(button=>button.addEventListener('click',()=>{const id=button.dataset[kind];document.querySelectorAll<HTMLElement>(`[data-${kind}-panel]`).forEach(panel=>panel.hidden=panel.dataset[kind+'Panel']!==id);document.querySelectorAll<HTMLButtonElement>(`[data-${kind}]`).forEach(b=>{const selected=b===button;if(kind==='showcase'){b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;}else b.setAttribute('aria-pressed',String(selected));});},{signal}));
 document.querySelectorAll<HTMLButtonElement>('[data-feature]').forEach(button=>button.addEventListener('click',()=>{const stage=button.closest<HTMLElement>('[data-visual]');if(!stage)return;const index=Number(button.dataset.featureIndex);stage.querySelector('[data-feature-caption]')!.textContent=button.dataset.feature!;stage.querySelectorAll<HTMLElement>('[data-feature-image]').forEach(image=>{image.hidden=Number(image.dataset.featureImage)!==index;image.setAttribute('aria-hidden',String(image.hidden));});stage.querySelectorAll<HTMLButtonElement>('[data-feature]').forEach(b=>{const selected=b===button;b.setAttribute('aria-pressed',String(selected));b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;});stage.dataset.selected=String(index);stage.classList.remove('feature-changed');void stage.offsetWidth;stage.classList.add('feature-changed');},{signal}));
 document.querySelectorAll<HTMLElement>('[data-comparison]').forEach(node=>{node.querySelector('input')!.addEventListener('input',e=>node.style.setProperty('--comparison',`${(e.target as HTMLInputElement).value}%`),{signal});});
 document.querySelectorAll<HTMLButtonElement>('[data-cinematic-demo]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.cinematicDemo;if(!exampleIds.includes(id as typeof exampleIds[number]))return;const embed=document.querySelector<HTMLElement>('.cinematic-embed')!,iframe=embed.querySelector('iframe')!;iframe.src=`/cinematic-${id}/`;embed.hidden=false;embed.scrollIntoView({behavior:'smooth',block:'start'});},{signal}));
 document.querySelector('[data-close-example]')?.addEventListener('click',()=>{const embed=document.querySelector<HTMLElement>('.cinematic-embed')!;embed.hidden=true;embed.querySelector('iframe')!.removeAttribute('src');},{signal});
 if(matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){let tiltEpoch=0;window.addEventListener('scroll',()=>{tiltEpoch++;},{passive:true,signal});window.addEventListener('resize',()=>{tiltEpoch++;},{signal});document.querySelectorAll<HTMLElement>('[data-tilt]').forEach(node=>{let rect:DOMRect|null=null,epoch=-1;node.addEventListener('pointerenter',()=>{rect=node.getBoundingClientRect();epoch=tiltEpoch;},{signal});node.addEventListener('pointermove',e=>{if(!rect||epoch!==tiltEpoch){rect=node.getBoundingClientRect();epoch=tiltEpoch;}node.style.setProperty('--rx',`${(e.clientY-rect.top-rect.height/2)/rect.height*-5}deg`);node.style.setProperty('--ry',`${(e.clientX-rect.left-rect.width/2)/rect.width*6}deg`);},{signal});node.addEventListener('pointerleave',()=>{rect=null;node.style.setProperty('--rx','0deg');node.style.setProperty('--ry','0deg');},{signal});});}
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('effect-visible',e.isIntersecting)),{rootMargin:'60px'});document.querySelectorAll('.visual-stage,.system-stage,.launch-art,.process-visual').forEach(n=>observer.observe(n));signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
 // One pause for every effect: this footer button and the homepage journey's #motion share body.motion-paused.
 const motionToggle=document.querySelector<HTMLElement>('[data-motion-toggle]');
 if(motionToggle){
  const label=()=>{const paused=document.body.classList.contains('motion-paused');motionToggle.setAttribute('aria-pressed',String(paused));motionToggle.textContent=paused?ui('Pokreni animacije','Resume animations','Animationen fortsetzen'):ui('Pauziraj animacije','Pause animations','Animationen pausieren');};
  motionToggle.addEventListener('click',()=>setPaused(!document.body.classList.contains('motion-paused')),{signal});
  document.addEventListener('concierge:motion',label,{signal});
 }
 mountStudio(signal);
 mountCoreStones(signal);
 mountShop(signal);
 window.addEventListener('pagehide',dispose,{signal,once:true});
}
// Back/Forward can bring the page back exactly as it was left, after pagehide released every effect. Start them again.
window.addEventListener('pageshow',event=>{if(event.persisted&&document.querySelector('[data-flight]'))mountEffects();});
