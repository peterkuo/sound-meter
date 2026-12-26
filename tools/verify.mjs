import './history.test.mjs';
import { homeFiles } from './home.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('18 languages, complete labels and primary language fallback', () => {
  assert.equal(Object.keys(messages).length,18);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]),lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(),lang+' '+field);
    for (const [,field] of read('index.html').matchAll(/data-(?:text|rich)="([^"]+)"/g)) assert.ok(t[field],field);
    assert.ok(/\*\*[^*]+\*\*/.test(t.usage) && t.usage.includes('\n\n'), lang + ' R034 usage');
    assert.ok(/\*\*[^*]+\*\*/.test(t.limits) && t.limits.includes('\n\n'), lang + ' R034 limits');
  }
  assert.equal(detectLanguage(['pl-PL','pt-BR']),'en');
  assert.equal(detectLanguage(['zh-Hant-CN']),'zh-TW');
  assert.equal(detectLanguage(['zh-Hans-HK']),'zh-CN');
  assert.equal(detectLanguage([], 'fr-CA'),'fr');
});

const moreAppsTag = /<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g;

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.ok(html.includes(read('version.js').trim()));
  const allowed = html.match(moreAppsTag) || [];
  assert.equal(allowed.length,1,'Expected single R042 directory link in offline.html');
  assert.doesNotMatch(html.replace(moreAppsTag,''), /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('R053 share button placed at top of Help dialog, omitted from offline HTML', () => {
  const page = read('index.html');
  assert.match(page, /<dialog\b[^>]*>[\s\S]*?<form method="dialog">[\s\S]*?<\/form>\s*<!-- web:share -->\s*<div class="share-row">\s*<button id="share" type="button">[\s\S]*?data-text="share"/);
  assert.doesNotMatch(read('offline.html'), /id="share"/);
});

test('R2 baseline: Open Graph, design tokens, reduced motion, recovery, schemaVersion and CI', () => {
  const page = read('index.html');
  const css = read('style.css');
  const app = read('app.js');
  for (const tag of ['property="og:type" content="website"', 'property="og:title"', 'property="og:description"', 'property="og:url"', 'property="og:image"']) {
    assert.ok(page.includes(tag), 'Missing ' + tag);
  }
  for (const token of ['--bg:', '--surface:', '--ink:', '--accent:', '--line:', '--radius:', '--tap-min:']) {
    assert.ok(css.includes(token), 'Missing token ' + token);
  }
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)/);
  assert.ok(page.includes('id="recovery"'));
  assert.match(app, /schemaVersion\s*=\s*1/);
  assert.match(app, /JSON\.parse/);
  assert.match(app, /addEventListener\('error'/);
  assert.match(app, /addEventListener\('unhandledrejection'/);
  assert.match(app, /event\.key === '\?'/);
  assert.match(read('site.js'), /1800/);
  assert.ok(existsSync('.github/workflows/verify.yml'));
  assert.ok(existsSync('tools/smoke.mjs'));
  assert.match(read('tools/preview.mjs'), /export function isAllowedPreviewFile/);
  assert.match(read('.github/workflows/verify.yml'), /node --test tools\/verify\.mjs/);
  assert.match(read('.github/workflows/verify.yml'), /node tools\/smoke\.mjs/);
});

test('v015 REVIEW Top 3: reset undo toast, installGuide fold, peak marker, Space shortcut and desktop-only keycap', () => {
  const page = read('index.html');
  const css = read('style.css');
  const app = read('app.js');
  const site = read('site.js');
  assert.ok(page.includes('id="undoToast"') && page.includes('id="undoReset"'));
  assert.ok(page.includes('id="peakMarker"'));
  assert.match(page, /<details id="installGuide">[\s\S]*?data-text="installTitle"[\s\S]*?id="offline"[\s\S]*?<\/details>/);
  assert.match(css, /@media \(hover:\s*hover\) and \(pointer:\s*fine\)\s*\{\s*#offline small\s*\{\s*display:\s*inline/);
  assert.match(css, /#needle\s*\{[^}]*transition:\s*transform\s+\.08s\s+ease-out/);
  assert.match(app, /showUndo/);
  assert.match(app, /event\.code === 'Space'/);
  assert.doesNotMatch(site, /· GoatCounter/);
  assert.ok(read('offline.html').includes('id="undoToast"'));
  assert.ok(read('offline.html').includes('id="peakMarker"'));
  assert.doesNotMatch(read('offline.html'), /id="installGuide"/);
});

test('R042 attribution beside version and directory link at bottom of Help', () => {
  const page = read('index.html');
  assert.match(page, /<span class="stamp" dir="ltr"><small id="version"><\/small> <span class="author-by">by TaiOne<\/span><\/span>/);
  const footer = page.match(/<footer>([\s\S]*?)<\/footer>/)[1];
  assert.match(footer, /<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>\s*$/);
  for (const [lang, t] of Object.entries(messages)) {
    assert.ok(t.moreApps.includes('TaiOne'), lang + ' moreApps');
    assert.ok(t.moreAppsLabel.includes('TaiOne'), lang + ' moreAppsLabel');
  }
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

const {createMeter, decibels, elapsedTime} = createRequire(import.meta.url)('../meter.js');

test('a tenfold amplitude change adds twenty dB', () => {
  const meter = createMeter();
  meter.sample([.01,-.01],1);
  const first = meter.read();
  assert.equal(first.current,60);
  assert.equal(first.maximum,60);
  assert.equal(decibels(.01),80);
  assert.equal(meter.read(-7).current,53);
  assert.equal(meter.read().current,60);
});

test('energy average weights elapsed time and includes quiet gaps', () => {
  const meter = createMeter();
  meter.sample([.1,-.1],1);
  meter.sample([0],3);
  const result = meter.read();
  assert.equal(result.duration,4);
  assert.ok(Math.abs(result.average - decibels(.01/4)) < 1e-8);
  assert.equal(result.maximum,80);
  assert.ok(result.current < result.average);
});

test('damping ignores frame rate, resume keeps history and resets smoothing', () => {
  const meters = [1,10].map(count => {
    const meter = createMeter();
    meter.sample([.01],1);
    for (let i = 0; i < count; i++) meter.sample([.1],.1/count);
    return meter;
  });
  assert.ok(Math.abs(meters[0].read().current - meters[1].read().current) < 1e-10);
  const {maximum} = meters[0].read();
  assert.ok(maximum > 60 && maximum < 80);
  meters[0].resume();
  meters[0].sample([.001],1);
  assert.equal(meters[0].read().current,40);
  assert.equal(meters[0].read().maximum,maximum);
  assert.equal(meters[0].read().duration,2.1);
});

test('empty samples, digital silence and time boundaries', () => {
  const meter = createMeter();
  meter.sample([],2);
  meter.sample([.1],0);
  assert.equal(meter.read().duration,0);
  meter.sample([0,0],1);
  assert.equal(meter.read().current,-Infinity);
  assert.equal(elapsedTime(0),'00:00');
  assert.equal(elapsedTime(3599.9),'59:59');
  assert.equal(elapsedTime(3600),'01:00:00');
  assert.equal(elapsedTime(3700),'01:01:40');
});

test('URL locale matching and primary-only fallbacks', () => {
  const {matchLanguage} = createRequire(import.meta.url)('../locales.js');
  assert.equal(matchLanguage('zh-HK'),'zh-TW');
  assert.equal(matchLanguage('zh-SG'),'zh-CN');
  assert.equal(matchLanguage('invalid'),undefined);
  assert.equal(detectLanguage(['nl','zh-TW']),'en');
  assert.equal(detectLanguage(['pt-BR','es']),'pt');
  assert.equal(detectLanguage([]),'en');
});

test('production links, sitemap and language selection agree', () => {
  const base = 'https://peterkuo.github.io/sound-meter/';
  const html = read('index.html');
  const urls = [base, ...Object.keys(messages).map(code => base + '?lang=' + code)];
  const alternates = [...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  assert.deepEqual(alternates.map(m => m[1]), ['x-default', ...Object.keys(messages)]);
  assert.deepEqual(alternates.map(m => m[2]), urls);
  assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]),urls);
  assert.ok(html.includes('rel="canonical" href="' + base + '"'));
  assert.ok(!read('offline.html').includes(base));
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('Help offers manual installation only on the hosted page', () => {
  const page = read('index.html');
  const offline = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.equal(messages['zh-TW'].checkUpdate, '檢查更新並安裝');
  assert.match(offline, /data-text="fixedVersion"/);
  assert.doesNotMatch(offline, /id="update"|serviceWorker/);
});

test('all localized install files match the directory and are cached', () => {
  const worker = read('sw.js');
  for (const [file, contents] of Object.entries(homeFiles())) {
    assert.equal(read(file), contents, file);
    assert.ok(worker.includes("'./" + file + "'"), file);
  }
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=ja'),/navigator\.standalone/);
  assert.match(await open('?from=webApps&lang=ja'),/window\.__fromDirectory=true;[\s\S]*__assets=browser.*2$/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,1);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,3);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,3);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/sound-meter/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location:new URL(url), navigator:{onLine:online}, window:{self,top:frame ? {} : self},
      document, fetch:(u,options) => { hits.push([new URL(u),options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length,0);
    document.visibilityState = 'visible';
    for (let i=0; i<2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private','index.html']) {
    const hits = simulate(entry+suffix);
    assert.equal(hits.length,1);
    const [[u,options]] = hits;
    assert.equal(u.origin+u.pathname,'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()],['p','t','rnd']);
    assert.equal(u.searchParams.get('p'),'/sound-meter/');
    assert.equal(u.searchParams.get('t'),'sound-meter');
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'origin');
  }
  for (const addr of ['file:///sound-meter/index.html','http://localhost/sound-meter/',
    'https://example.org/sound-meter/',entry+'other.html',entry+'offline.html',entry+'nested/']) {
    assert.equal(simulate(addr).length,0);
  }
  assert.equal(simulate(entry,false).length,0);
  assert.equal(simulate(entry,true,true).length,0);
});
