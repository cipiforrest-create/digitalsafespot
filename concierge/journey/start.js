/* global document, addEventListener, HTMLScriptElement, MutationObserver, innerWidth, innerHeight */
// Runs before the first picture is painted, so the page never shows its plain version, or the wide layout in an upright window, first.
const html=document.documentElement;html.classList.add('js');
const wait=new MutationObserver(()=>{const stage=document.querySelector('[data-stage]');if(!stage)return;wait.disconnect();stage.toggleAttribute('data-narrow',innerWidth<innerHeight);});
wait.observe(html,{childList:true,subtree:true});
// If the page's script cannot load, the plain version returns.
addEventListener('error',e=>{if(e.target instanceof HTMLScriptElement&&'app' in e.target.dataset)html.classList.remove('js');},true);
