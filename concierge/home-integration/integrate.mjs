import {mkdirSync, readFileSync} from 'node:fs';
import {transformSync} from 'esbuild';
import {load} from 'cheerio';
import {writeGeneratedFile} from '../write-generated-file.mjs';
import {xCoreSection} from './home-v2.mjs';
import {flightDialogs, flightEnabled, flightPreload, flightSection} from './flight.mjs';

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
  const flight = flightEnabled();
  if (flight) {
    // One continuous 3D flight stands in for the hero, X Core and the scroll story. The example dial and the audit
    // result move into a side panel with their ids, so assets/dx-home/home.js drives them as before.
    const board = hero.find('#signal-board'), result = hero.find('#result');
    if (board.length !== 1 || result.length !== 1) throw new Error('Nedostaje X Signal panel početne stranice.');
    $('#dx-home').append(flightDialogs($.html(board), $.html(result)));
    hero.replaceWith(flightSection());
    shell.remove();
  } else {
  hero.after($('<div class="cinema-shell" data-story-shell></div>').append(story));
  const voice = shell.find('.xh-core');
  voice.find('canvas').remove();
  voice.find('.xh-caption').html('Digital X AI · <button type="button" data-text>Napišite poruku</button>');
  hero.find('.hero-copy').append(voice);
  hero.find('.scroll-link').before(shell.find('.xh-goals'), shell.find('.xh-signoff'));
  shell.remove();
  }
  // The full-screen story above already shows the orb, the X and the connected systems, so the
  // journey keeps its copy and controls but drops its own boxed 3D scene (journey--flat).
  const journey = main.find('#journey');
  if (journey.length !== 1) throw new Error('Nedostaje sekcija #journey.');
  journey.addClass('journey--flat');
  // The existing homepage router swaps <main>. These links use full document navigation
  // so the destination gets its own native styles and models. Fragment links stay native.
  $('#dx-home').find('a[href]:not([target])').attr('target','_self');
  // The flight's first screen is styled inline: it is the largest paint and must not wait for a stylesheet.
  if (flight) {
    const inline = $('head style[data-inline="/css/x-stage.css"]');
    if (inline.length !== 1) throw new Error('Nedostaje stil prvog ekrana.');
    $('head link[rel=preload][as=image]').first().before(flightPreload);
    $('head link[rel=preload][as=image][imagesrcset*="/media/x-stage/"]').remove();
    inline.remove();
  }
  const baseBundleParts=[];
  let insertedBaseLink=false;
  $('head style').each((_,el)=>{
    const style=$(el);
    const faces=[];
    const rules=style.text().replace(/@font-face\s*\{[^}]*\}/gi,face=>{faces.push(face);return '';});
    const scoped=faces.join('\n')+'\n@scope (:root) to (#dx-home > :not(.cinema-shell)) {\n'+rules+'\n}';
    const minCss=transformSync(scoped,{loader:'css',minify:true}).code;
    const inlineId=style.attr('data-inline');
    // Keep x-stage.css inline (critical above-the-fold hero + asserted by client-routes.test.ts).
    if(inlineId==='/css/x-stage.css'){
      style.text(minCss);
      return;
    }
    baseBundleParts.push(minCss);
    if(!insertedBaseLink){
      style.replaceWith('<link rel="stylesheet" href="/assets/dx-home/home-base.css">');
      insertedBaseLink=true;
    }else{
      style.remove();
    }
  });
  $('head').append('<style>body{font-family:Inter,Arial,sans-serif}#mobile-menu:not([hidden]){display:grid;max-height:calc(100dvh - 96px);overflow:auto}</style>');
  // The redesigned homepage styles stop at the 3D story (or flight) so they do not restyle it.
  const limit = flight ? '.dx-flight, .flight-sheet > :not(.flight-sheet-body)' : '.cinema-shell';
  const homeCss = readFileSync(new URL('../../assets/dx-home/home.css', import.meta.url), 'utf8').replaceAll('@scope (#dx-home) {',`@scope (#dx-home) to (${limit}) {`);
  if (!homeCss.includes(`@scope (#dx-home) to (${limit}) {`)) throw new Error('home.css scope se promijenio.');
  const flatCss = '@scope (#dx-home) to (.cinema-shell) {.journey--flat>.stage,.journey--flat #motion{display:none}.journey--flat .act{min-height:auto;scroll-margin-top:0;padding-block:clamp(56px,9svh,112px)}.journey--flat .act-copy{position:static}}';
  const v2BundleParts=[transformSync(`${homeCss}\n${flatCss}`, { loader: 'css', minify: true }).code];
  // Hero from the X Signal mockup (assets/dx-home/hero-v2.css), X Core; DX_HOME=0 builds without them.
  if (flight) {
    const css = transformSync(readFileSync(new URL('../../assets/dx-home/flight.css', import.meta.url), 'utf8'), { loader: 'css', minify: true }).code;
    $('head').append(`<style data-inline="/assets/dx-home/flight.css">${css}</style>`);
  } else if (process.env.DX_HOME !== '0') {
    $('section.hero').first().addClass('hero-v2');
    $('section.hero').first().after(xCoreSection());
    for (const css of ['hero-v2.css', 'home-v2.css']) {
      v2BundleParts.push(transformSync(readFileSync(new URL(`../../assets/dx-home/${css}`, import.meta.url), 'utf8'), { loader: 'css', minify: true }).code);
    }
  }
  mkdirSync('public/assets/dx-home',{recursive:true});
  if(baseBundleParts.length)writeGeneratedFile('public/assets/dx-home/home-base.css',baseBundleParts.join('\n'));
  writeGeneratedFile('public/assets/dx-home/home-v2-bundle.css',v2BundleParts.join('\n'));
  $('head').append('<link rel="stylesheet" href="/assets/dx-home/home-v2-bundle.css"><script type="module" src="/assets/dx-home/home.js"></script>');
  return $.html();
}
