// Chat button for pages without the full Concierge (guides, services, legal pages, 3D viewers, examples).
// Only the button loads with the page; the conversation itself is fetched on the first click.
(() => {
  if (window.__dxChat || document.getElementById('conversation') || window.top !== window) return;
  window.__dxChat = true;
  const lang = ['en', 'de'].includes(document.documentElement.lang) ? document.documentElement.lang : 'bs';
  const label = { bs: 'Otvorite chat s AI asistentom', en: 'Open the chat with the AI assistant', de: 'Chat mit dem KI-Assistenten öffnen' }[lang];
  const failed = { bs: 'Chat se nije otvorio. Pokušajte ponovo.', en: 'The chat did not open. Please try again.', de: 'Der Chat wurde nicht geöffnet. Bitte erneut versuchen.' }[lang];
  const mount = () => {
    const host = document.createElement('div');
    host.id = 'dx-chat';
    host.setAttribute('data-nosnippet', '');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
:host{all:initial;position:fixed;z-index:9000;right:max(20px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));font-family:Inter,Arial,sans-serif}
button.open{display:grid;place-items:center;width:58px;height:58px;padding:0;border:1px solid #fff;border-radius:50%;background:linear-gradient(135deg,#fbfbf8,#c9cccb 55%,#f1f0ee);color:#111315;box-shadow:0 10px 34px #000b;cursor:pointer}
button.open:focus-visible{outline:3px solid #9fc4ff;outline-offset:3px}button.open[hidden]{display:none}button.open[aria-busy=true]{opacity:.6}
@media(max-width:760px){:host{right:14px;bottom:calc(14px + env(safe-area-inset-bottom))}button.open{width:54px;height:54px}}
</style><button class="open" type="button" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.6A8 8 0 1 1 20.5 11.5Z"/><path d="M9 11.5h.01M12.5 11.5h.01M16 11.5h.01" stroke-width="2.4"/></svg></button>`;
    const button = root.querySelector('button');
    button.setAttribute('aria-label', label);
    let chat = null;
    button.addEventListener('click', async () => {
      button.setAttribute('aria-busy', 'true');
      try {
        chat ||= (await import('/ai-concierge-preview/assets/chat.js')).mountChat(root, button);
        chat.open();
        host.style.zIndex = '100000'; // above the cookie bar, which would cover the message field
      } catch { button.title = failed; } finally { button.removeAttribute('aria-busy'); }
    });
    document.body.append(host);
    new MutationObserver(() => { if (!button.hidden) host.style.zIndex = ''; }).observe(button, { attributeFilter: ['hidden'] });
    // The cookie bar sits at the bottom of the screen until a choice is made: stay above it.
    const bar = document.querySelector('.dx-consent');
    if (bar && innerWidth <= 1100) {
      host.style.bottom = `${bar.offsetHeight + 28}px`;
      new MutationObserver((_, watch) => { if (!bar.isConnected || bar.hidden) { host.style.bottom = ''; watch.disconnect(); } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    }
  };
  if (document.readyState === 'complete') mount(); else addEventListener('load', mount, { once: true });
})();
