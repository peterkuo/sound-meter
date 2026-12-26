'use strict';

const el = id => document.getElementById(id);
const language = el('language');
const dialog = document.querySelector('dialog');
const storageKey = 'webSoundMeter.language';
const trimKey = 'webSoundMeter.offset';
const metaKey = 'webSoundMeter.meta';
const schemaVersion = 1;
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
let offset = 0, t;
function readMeta() {
  try {
    const raw = localStorage.getItem(metaKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
function saveMeta() {
  try {
    localStorage.setItem(metaKey, JSON.stringify({ schemaVersion }));
  } catch {}
}
const existingMeta = readMeta();
try {
  choice ||= matchLanguage(localStorage.getItem(storageKey));
  const rawOffset = localStorage.getItem(trimKey);
  if (rawOffset !== null && rawOffset.trim() !== '') {
    const saved = Number(rawOffset);
    if (Number.isInteger(saved) && Math.abs(saved) <= 30) offset = saved;
  }
} catch {}
if (!existingMeta || existingMeta.schemaVersion !== schemaVersion) {
  saveMeta();
}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name,code));

function renderRichText(container, text) {
  container.replaceChildren();
  for (const part of String(text || '').split(/\n\n+/)) {
    if (!part.trim()) continue;
    const p = document.createElement('p');
    const tokens = part.split(/(\*\*[^*]+\*\*)/g);
    for (const token of tokens) {
      if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
        const strong = document.createElement('strong');
        strong.textContent = token.slice(2, -2);
        p.append(strong);
      } else if (token) {
        p.append(document.createTextNode(token));
      }
    }
    container.append(p);
  }
}

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  t = messages[code];
  document.documentElement.lang = code;
  updateInstallName(code);
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language','help','close','reset']) {
    const label = t[id === 'reset' ? 'clear' : id];
    el(id).setAttribute('aria-label', label);
    el(id).title = label;
  }
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  for (const node of document.querySelectorAll('[data-rich]')) renderRichText(node, t[node.dataset.rich]);
  el('moreApps').setAttribute('aria-label', t.moreAppsLabel);
  if (el('recoveryText')) el('recoveryText').textContent = t.errorTitle;
  if (el('recoveryReload')) el('recoveryReload').textContent = t.errorReload;
  if (el('recoveryReset')) el('recoveryReset').textContent = t.errorReset;
  render();
}
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  saveMeta();
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  try { history.replaceState(null,'',url); } catch {}
  translate();
};
window.addEventListener('languagechange',()=>{ if (!choice) translate(); });
function openHelp() {
  const shareStatus = el('shareStatus');
  if (shareStatus) {
    shareStatus.classList.remove('is-visible');
    delete shareStatus.dataset.text;
    shareStatus.textContent = '';
  }
  dialog.showModal();
  dialog.scrollTop = 0;
}
el('help').onclick = openHelp;
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  const tag = event.target?.tagName || '';
  if (event.key === '?' && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && !dialog.open) {
    event.preventDefault();
    openHelp();
  } else if ((event.code === 'Space' || event.key === ' ') && !dialog.open &&
      !/^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/.test(tag)) {
    event.preventDefault();
    el('toggle').click();
  } else if (event.key === 'Escape' && dialog.open) {
    dialog.close();
  }
});

function point(db, r) {
  const a = (db - 70) * 1.32 * Math.PI / 180;
  return (200 + r * Math.sin(a)) + ' ' + (192 - r * Math.cos(a));
}

function drawFace() {
  let scale = '';
  for (const [from,to,color] of [[20,70,'#608573'],[70,90,'#daa04b'],[90,120,'#ca6447']]) {
    scale += `<path d="M${point(from,173)} A173 173 0 0 1 ${point(to,173)}"
      stroke="${color}" stroke-width="6" fill="none"/>`;
  }
  for (let i = 20; i <= 120; i++) {
    const major = i % 10 === 0, mid = i % 5 === 0;
    scale += `<path d="M${point(i,166)} L${point(i,major ? 151 : mid ? 155 : 160)}"
      stroke-width="${major ? 2.2 : mid ? 1.6 : 1}" stroke="currentColor"/>`;
    if (major) {
      const [x,y] = point(i,136).split(' ');
      scale += `<text x="${x}" y="${Number(y)+6}">${i}</text>`;
    }
  }
  el('scale').innerHTML = scale;
  const bar = 'M7 5 12 0H45L50 5 45 10H12Z';
  const side = 'M5 7 10 12V42L5 47 0 42V12Z';
  const pieces = [bar,side,side,bar,side,side,bar];
  const places = [[0,0],[0,0],[47,0],[0,44],[0,44],[47,44],[0,88]];
  for (let d = 0; d < 3; d++) {
    el('digits').insertAdjacentHTML('beforeend', pieces.map((path,i) =>
      `<path transform="translate(${places[i][0]+64*d} ${places[i][1]})" d="${path}"/>`
    ).join(''));
  }
}

const segments = ['1110111','0010010','1011101','1011011','0111010',
  '1101011','1101111','1010010','1111111','1111011'];
let previous;
function showDigits(text) {
  if (previous === text) return;
  previous = text;
  el('value').textContent = text;
  el('digits').classList.toggle('low',text.startsWith('<'));
  const chars = text.replace('<','').padStart(3);
  const mask = [...chars].map(c => c === '-' ? '0001000' : segments[c] || '0000000').join('');
  Array.from(el('digits').children).forEach((p,i) => p.classList.toggle('on',mask[i] === '1'));
}

let meter = createMeter();
let session = null, message = 'privacy';
let undoSnapshot = null, undoTimer = 0;
function clearUndo() {
  clearTimeout(undoTimer);
  undoTimer = 0;
  undoSnapshot = null;
  const toast = el('undoToast');
  if (toast) {
    toast.classList.remove('is-visible');
    toast.hidden = true;
  }
}
function showUndo(snapshot) {
  clearTimeout(undoTimer);
  undoSnapshot = snapshot;
  const toast = el('undoToast');
  if (!toast) return;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add('is-visible'));
  undoTimer = setTimeout(clearUndo, 3000);
}
function setText(id, value) {
  const node = el(id);
  if (node.textContent !== value) node.textContent = value;
}
function render() {
  const { duration, current, average, maximum } = meter.read(offset);
  const format = db => !duration ? '--' : db < 20 ? '<20' : String(Math.round(db));
  const noSignal = message === 'silent';
  showDigits(noSignal ? '--' : format(current));
  setText('average',format(average));
  setText('maximum',format(maximum));
  setText('elapsed',elapsedTime(duration));
  el('elapsed').classList.toggle('hours',duration >= 3600);
  const angle = !duration || noSignal ? -75 : 1.32 * (Math.max(20,Math.min(120,current)) - 70);
  el('needle').style.transform = 'rotate(' + angle + 'deg)';
  const peakMarker = el('peakMarker');
  if (peakMarker) {
    if (!duration || !Number.isFinite(maximum)) {
      peakMarker.setAttribute('hidden', '');
    } else {
      peakMarker.removeAttribute('hidden');
      const peakAngle = 1.32 * (Math.max(20, Math.min(120, maximum)) - 70);
      peakMarker.style.transform = 'rotate(' + peakAngle + 'deg)';
    }
  }
  el('reset').disabled = !duration;
  const action = session ? (session.stream ? 'pause' : 'cancel') : duration ? 'resume' : 'start';
  if (el('toggle').dataset.mode !== action) el('toggle').dataset.mode = action;
  setText('action',t[action]);
  setText('status',t[message]);
  el('status').classList.toggle('warning',['failed','unavailable','denied','silent'].includes(message));
  setText('offset',(offset > 0 ? '+' : '') + offset + ' dB');
  el('minus').disabled = offset <= -30;
  el('plus').disabled = offset >= 30;
}
function adjust(step) {
  offset = Math.max(-30, Math.min(30, offset + step));
  try { localStorage.setItem(trimKey, String(offset)); } catch {}
  saveMeta();
  render();
}
el('minus').onclick = () => adjust(-1);
el('plus').onclick = () => adjust(1);

function release(stream) {
  stream?.getTracks().forEach(track => track.stop());
}
function stop(reason) {
  const old = session;
  session = null;
  if (old) {
    cancelAnimationFrame(old.frame);
    release(old.stream);
    old.context?.close().catch(()=>{});
  }
  message = reason || (meter.read().duration ? 'held' : 'privacy');
  render();
}

function measure(active) {
  const { context, analyser } = active;
  const buffer = new Float32Array(analyser.fftSize);
  let previousTime = context.currentTime, lastPaint = 0, silent = 0;
  meter.resume();
  function tick() {
    if (active !== session) return;
    const now = context.currentTime;
    const rawDt = now - previousTime;
    if (rawDt >= 0.03) {
      previousTime = now;
      const dt = Math.min(rawDt, 0.25);
      analyser.getFloatTimeDomainData(buffer);
      silent = buffer.some(x => x !== 0) ? 0 : silent + dt;
      // Zero samples between sounds count toward active time and energy.
      // Skip leading digital silence while the input is still warming up.
      if (!silent || active.hasSignal) {
        active.hasSignal = true;
        meter.sample(buffer, dt);
      }
      message = silent > 1 ? 'silent' : 'live';
      if (now - lastPaint >= 0.1) {
        lastPaint = now;
        render();
      }
    }
    active.frame = requestAnimationFrame(tick);
  }
  tick();
}

async function start() {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!navigator.mediaDevices?.getUserMedia || !AudioEngine) return stop('unavailable');
  const active = session = {};
  message = 'waiting';
  render();
  const fail = () => { if (active === session) stop('failed'); };
  try {
    const ctx = active.context = new AudioEngine();
    ctx.resume().catch(() => {});
    const stream = await navigator.mediaDevices.getUserMedia({audio:{
      echoCancellation:false, noiseSuppression:false, autoGainControl:false, channelCount:1
    }});
    if (active !== session) return release(stream);
    active.stream = stream;
    for (const track of stream.getTracks()) track.onended = fail;
    if (ctx.state !== 'running') await ctx.resume();
    if (active !== session) return;
    ctx.onstatechange = () => { if (ctx.state !== 'running') fail(); };
    active.source = ctx.createMediaStreamSource(stream);
    active.analyser = ctx.createAnalyser();
    active.analyser.fftSize = 4096;
    active.source.connect(active.analyser);
    message = 'live';
    render();
    measure(active);
  } catch (error) {
    if (session === active) stop(error.name === 'NotAllowedError' ? 'denied' : 'failed');
  }
}
el('toggle').onclick = () => session ? stop() : start();
el('reset').onclick = () => {
  if (!meter.read().duration) return;
  const previousMeter = meter;
  meter = createMeter();
  if (!session) message = 'privacy';
  render();
  showUndo(previousMeter);
};
el('undoReset')?.addEventListener('click', () => {
  if (!undoSnapshot) return;
  meter = undoSnapshot;
  if (session) {
    meter.resume();
  } else {
    message = meter.read().duration ? 'held' : 'privacy';
  }
  clearUndo();
  render();
});
document.addEventListener('visibilitychange',()=>{ if (document.hidden && session) stop(); });
window.addEventListener('pagehide',()=>{ if (session) stop(); });
function showRecovery() {
  const box = el('recovery');
  if (!box) return;
  el('recoveryText').textContent = (t && t.errorTitle) || 'Something went wrong. You can reload or reset settings.';
  el('recoveryReload').textContent = (t && t.errorReload) || 'Reload';
  el('recoveryReset').textContent = (t && t.errorReset) || 'Reset settings';
  box.hidden = false;
}
el('recoveryReload')?.addEventListener('click', () => location.reload());
el('recoveryReset')?.addEventListener('click', () => {
  try {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(trimKey);
    localStorage.removeItem(metaKey);
  } catch {}
  location.reload();
});
window.addEventListener('error', event => {
  if (event?.message && !/ResizeObserver loop/i.test(event.message)) showRecovery();
});
window.addEventListener('unhandledrejection', () => showRecovery());
drawFace();
translate();
