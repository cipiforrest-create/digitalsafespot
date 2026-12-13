// Silver Studio: two buttons jump the existing before/after slider ([data-comparison], page-effects.ts) to either
// end. The slider stays the single source of truth; the buttons only report whether an end is showing.
export function mountStudio(signal:AbortSignal){
 const studio=document.querySelector<HTMLElement>('[data-studio]');
 const input=studio?.querySelector<HTMLInputElement>('[data-comparison] input[type=range]');
 if(!studio||!input)return;
 const buttons=[...studio.querySelectorAll<HTMLButtonElement>('[data-studio-set]')];
 const sync=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studioSet===input.value)));
 buttons.forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.studioSet!;input.dispatchEvent(new Event('input',{bubbles:true}));},{signal}));
 input.addEventListener('input',sync,{signal});
 sync();studio.dataset.ready='1';
}
