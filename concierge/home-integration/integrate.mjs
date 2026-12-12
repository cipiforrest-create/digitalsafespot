import {readFileSync} from 'node:fs';
import {load} from 'cheerio';

export function integrateHome(html, content) {
  const $=load(html);
  if ($('html').attr('lang')!=='bs' || $('body').attr('data-page')!=='home') return html;
  const main=$('main#main'), header=main.find('header.dx-navigation'), menu=main.find('#mobile-menu');
  if (main.find('#dx-home').length) return html;
  if (main.length!==1 || header.length!==1 || menu.length!==1) throw new Error('Nedostaje izvorno Digital X zaglavlje.');
  const shell = main.children('.cinema-shell');
  const film = main.children('#cinematic[data-sequence]');
  if (shell.length !== 1 || film.length !== 1) throw new Error('Nedostaje cinematic sekcija početne stranice.');
  shell.before(header, menu, content);
  const hero = main.find('#signal');
  // The full-screen 3D scroll story (orb -> X -> connected systems) plays right after the new hero,
  // as it did before the homepage redesign. It keeps its own styles (see the @scope limits below).
  const story = shell.find('[data-cinema-story]');
  if (story.length !== 1) throw new Error('Nedostaje 3D scroll priča početne stranice.');
  hero.after($('<div class="cinema-shell" data-story-shell></div>').append(story));
  const voice = shell.find('.xh-core');
  voice.find('canvas').remove();
  voice.find('.xh-caption').html('Digital X AI · <button type="button" data-text>Napišite poruku</button>');
  hero.find('.hero-copy').append(voice);
  hero.find('.scroll-link').before(shell.find('.xh-goals'), shell.find('.xh-signoff'));
  shell.remove();
  // The existing homepage router swaps <main>. These links use full document navigation
  // so the destination gets its own native styles and models. Fragment links stay native.
  $('#dx-home').find('a[href]:not([target])').attr('target','_self');
  $('head style').each((_,el)=>{
    const style=$(el);
    const faces=[];
    const rules=style.text().replace(/@font-face\s*\{[^}]*\}/gi,face=>{faces.push(face);return '';});
    style.text(faces.join('\n')+'\n@scope (:root) to (#dx-home > :not(.cinema-shell)) {\n'+rules+'\n}');

  });
  $('head').append('<style>body{font-family:Inter,Arial,sans-serif}#mobile-menu:not([hidden]){display:grid;max-height:calc(100dvh - 96px);overflow:auto}</style>');
  // The redesigned homepage styles stop at the 3D story so they do not restyle it.
  const homeCss = readFileSync(new URL('../../assets/dx-home/home.css', import.meta.url), 'utf8').replaceAll('@scope (#dx-home) {','@scope (#dx-home) to (.cinema-shell) {');
  if (!homeCss.includes('@scope (#dx-home) to (.cinema-shell) {')) throw new Error('home.css scope se promijenio.');
  $('head').append(`<style>${homeCss}</style><script type="module" src="/assets/dx-home/home.js"></script>`);
  return $.html();
}
