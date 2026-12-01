/* Fala em Cena · Aulas rápidas — app de idiomas para tecnologia. Vanilla JS, sem dependências. */
(() => {
const CUR = window.CURRICULUM, LANGS = window.LANGS;
const NAT = window.NATIVE ? NATIVE.get() : 'pt';
const ORDER = window.LANG_ORDER.filter(k => k !== NAT); // a língua que a pessoa fala não aparece para aprender
window.addEventListener('nativechange', () => location.reload());
const $app = document.getElementById('app');
const STORE = 'fluente-v1';
const today = () => new Date().toISOString().slice(0, 10);

/* ---------- estado ---------- */
const defaults = { xp: 0, streak: 0, lastDay: null, last: null, progress: {}, mistakes: {}, settings: { rate: 1, rom: true, sfx: true } };
let S;
try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch { S = { ...defaults }; }
S.settings = Object.assign({}, defaults.settings, S.settings);
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch {} };

const levelById = id => CUR.find(l => l.id === id);
const lessonKey = (lv, i) => `${lv}-${i}`;
const itemKey = (lv, li, ii) => `${lv}-${li}-${ii}`;
const totalLessons = CUR.reduce((n, l) => n + l.lessons.length, 0);
const doneCount = lang => Object.keys(S.progress[lang] || {}).length;
const pctOf = lang => Math.round(doneCount(lang) / totalLessons * 100);
function nextLesson(lang) {
  const p = S.progress[lang] || {};
  for (const lv of CUR) for (let i = 0; i < lv.lessons.length; i++) if (!p[lessonKey(lv.id, i)]) return { lv: lv.id, i };
  return null;
}
const mistakesOf = lang => Object.keys(S.mistakes[lang] || {});
const getItem = key => { const [lv, li, ii] = key.split('-'); return levelById(lv).lessons[+li].items[+ii]; };
const tgt = (it, lang) => it[lang];
const mean = (it, lang) => (NAT !== lang && it[NAT]) || (lang === 'en' ? it.pt : it.en); // significado na língua da pessoa
const rom = (it, lang) => LANGS[lang].rom ? it[LANGS[lang].rom] : '';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const setAccent = lang => document.documentElement.style.setProperty('--c', lang ? LANGS[lang].color : 'var(--accent)');
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }
const ICON_PLAY = materialIcon('play_arrow', 16);
const ICON_SOUND = materialIcon('volume_up', 34);

/* ---------- áudio ---------- */
const audioCache = {}; let current = null;
async function loadAudio(lang, lv) {
  const k = `${lang}-${lv}`;
  if (!audioCache[k]) audioCache[k] = fetch(`audio/${k}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => ({}));
  return audioCache[k];
}
function stopAudio() { if (current) { current.pause(); current.onended && current.onended(); current = null; } if (window.speechSynthesis) speechSynthesis.cancel(); document.querySelectorAll('.playing').forEach(e => e.classList.remove('playing')); }
async function play(lang, key, { slow = false, el = null } = {}) {
  stopAudio();
  const rate = S.settings.rate * (slow ? 0.7 : 1);
  const bundle = await loadAudio(lang, key.split('-')[0]);
  el && el.classList.add('playing');
  const done = () => el && el.classList.remove('playing');
  return new Promise(res => {
    const finish = () => { done(); res(); };
    if (bundle[key]) {
      const a = new Audio('data:audio/mp4;base64,' + bundle[key]); current = a;
      a.playbackRate = rate; a.preservesPitch = true;
      a.onended = a.onerror = () => { if (current === a) current = null; a.onended = null; finish(); };
      a.play().catch(finish);
    } else if (window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance(tgt(getItem(key), lang)); u.lang = LANGS[lang].tts; u.rate = rate;
      u.onend = u.onerror = finish; speechSynthesis.speak(u);
    } else finish();
  });
}
let actx;
function sfx(ok) {
  if (!S.settings.sfx) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [660, 880] : [300, 220];
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, actx.currentTime + i * .09); g.gain.exponentialRampToValueAtTime(0.15, actx.currentTime + i * .09 + .02);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + i * .09 + .18); o.connect(g).connect(actx.destination); o.start(actx.currentTime + i * .09); o.stop(actx.currentTime + i * .09 + .2); });
  } catch {}
}

/* ---------- reconhecimento de voz ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[\s.,!?¿¡;:'"「」、。，？！…\-]/g, '');
function similarity(a, b) {
  a = norm(a); b = norm(b); if (!a || !b) return 0;
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}
const MIC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
const isBrave = !!navigator.brave;
// erros em que o serviço de reconhecimento não funciona neste navegador: vai para o modo gravação
const SR_BROKEN = ['unsupported', 'service-not-allowed', 'network', 'language-not-supported'];
let srBroken = !SR || isBrave;
function listen(lang, onStatus) {
  return new Promise((res, rej) => {
    if (!SR) return rej('unsupported');
    stopAudio();
    let r; try { r = new SR(); } catch { return rej('unsupported'); }
    r.lang = LANGS[lang].sr; r.maxAlternatives = 5; r.interimResults = true; r.continuous = false;
    let finals = [], interim = '', failed = null, settled = false;
    const finish = () => {
      if (settled) return; settled = true; clearTimeout(timer);
      if (finals.length) res(finals); else if (interim) res([interim]); else rej(failed || 'no-speech');
    };
    const timer = setTimeout(() => { try { r.stop(); } catch {} }, 9000);
    r.onaudiostart = () => onStatus && onStatus('listening');
    r.onspeechstart = () => onStatus && onStatus('speech');
    r.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const resu = e.results[i];
        if (resu.isFinal) finals = [...resu].map(a => a.transcript);
        else { interim = resu[0].transcript; onStatus && onStatus('interim', interim); }
      }
    };
    r.onerror = e => { failed = e.error; };
    r.onend = finish;
    try { r.start(); } catch { settled = true; clearTimeout(timer); rej('unsupported'); }
  });
}
// pede o microfone e mostra o volume captado em tempo real
async function openMic(meterEl) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  let raf, ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser(); an.fftSize = 512; src.connect(an);
    const buf = new Uint8Array(an.fftSize);
    const tick = () => {
      an.getByteTimeDomainData(buf); let peak = 0;
      for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
      const lvl = Math.min(1, peak / 50); meterEl && meterEl.style.setProperty('--lvl', lvl.toFixed(2));
      if (lvl > 0.12) meterEl && (meterEl.dataset.heard = '1');
      raf = requestAnimationFrame(tick);
    };
    tick();
  } catch {}
  return { stream, close() { cancelAnimationFrame(raf); stream.getTracks().forEach(t => t.stop()); ctx && ctx.close(); meterEl && meterEl.style.setProperty('--lvl', 0); } };
}
function micErrorText(err) {
  const ua = navigator.userAgent, safari = /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua), ios = /iPhone|iPad/.test(ua);
  if (err === 'not-allowed' || err === 'NotAllowedError' || err === 'SecurityError')
    return 'O navegador bloqueou o microfone para este site. Clique no cadeado ao lado do endereço, permita o Microfone e recarregue a página.';
  if (err === 'audio-capture' || err === 'NotFoundError' || err === 'NotReadableError')
    return 'Não encontrei um microfone disponível. Confira se ele está conectado e se outro app (Zoom, Meet) não está usando.';
  if (err === 'service-not-allowed')
    return safari ? (ios ? 'No iPhone, o reconhecimento de voz precisa da Siri ligada (Ajustes → Siri). Enquanto isso, use o modo gravação.' : 'No Safari, o reconhecimento de voz precisa do Ditado ligado (Ajustes do Sistema → Teclado → Ditado). Enquanto isso, use o modo gravação.')
      : 'Este navegador não liberou o serviço de reconhecimento de voz. Use o modo gravação.';
  if (err === 'network') return 'O serviço de reconhecimento de voz do navegador não respondeu. Isso é comum no Brave e em redes corporativas. Use o modo gravação.';
  if (err === 'language-not-supported') return 'Este navegador não reconhece fala neste idioma. Use o modo gravação.';
  if (err === 'unsupported') return 'Este navegador não tem reconhecimento de voz. Use o modo gravação, ou abra no Chrome para ter a nota automática.';
  if (err === 'no-speech') return 'Não ouvi nada. Toque no microfone, espere aparecer “Ouvindo…” e fale logo em seguida, perto do microfone.';
  return 'Não consegui ouvir. Tente de novo.';
}

/* ---------- streak e XP ---------- */
function award(xp) {
  S.xp += xp;
  const t = today();
  if (S.lastDay !== t) {
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = t;
  }
  save();
}
const streakAlive = () => S.lastDay === today() || S.lastDay === new Date(Date.now() - 864e5).toISOString().slice(0, 10);

/* ---------- topo ---------- */
function topBar() {
  const st = streakAlive() ? S.streak : 0;
  return `<header class="top">
    <a class="brand" href="#/"><span class="logo">fc</span>Aulas rápidas</a>
    <div class="chips">
      <span class="chip" title="Dias seguidos estudando">${materialIcon('local_fire_department')} ${st}</span>
      <label class="chip native-chip" title="A língua que você fala sai da lista">${materialIcon('translate')} ${NATIVE.select('app-sel')}</label>
      <span class="chip hide-sm" title="Pontos de experiência">${materialIcon('star')} ${S.xp} XP</span>
      <button class="icon-btn" data-act="settings" aria-label="Ajustes">${materialIcon('settings')}</button>
    </div></header>`;
}

/* ---------- tela inicial ---------- */
function viewHome() {
  setAccent(null);
  const last = S.last && LANGS[S.last] && S.last !== NAT ? S.last : null;
  let hero = '';
  if (last) {
    const nx = nextLesson(last), L = LANGS[last];
    const les = nx ? levelById(nx.lv).lessons[nx.i] : null;
    hero = `<a class="card hero" href="${nx ? `#/l/${last}/${nx.lv}/${nx.i}` : `#/c/${last}`}" style="--c:${L.color}">
      <span class="badge" style="--c:${L.color}">${L.badge}</span>
      <span class="grow"><span class="muted small">Continuar · ${L.name}</span>
        <h2>${les ? esc(les.title) : 'Curso concluído'}</h2>
        <span class="muted small">${les ? `${levelById(nx.lv).code} · aula ${nx.i + 1} de 6` : 'Revise para manter a fluência'}</span></span>
      <span class="btn primary" style="background:${L.color};border-color:${L.color}">${les ? 'Continuar' : 'Abrir'}</span></a>`;
  }
  const list = ORDER.map((k, idx) => {
    const L = LANGS[k], p = pctOf(k);
    return `<a class="card lang" href="#/c/${k}" style="--c:${L.color}">
      <span class="rank">${idx + 1}</span>
      <span class="badge">${L.badge}</span>
      <span><span class="name">${L.name}</span><span class="native">${L.native}</span>
        <div class="why">${L.why}</div>
        <div class="bar"><i style="width:${p}%"></i></div></span>
      <span class="pct">${p}%</span></a>`;
  }).join('');
  $app.innerHTML = `<div class="wrap">${topBar()}
    <h1>${last ? 'Bom te ver de novo.' : 'Escolha um idioma e comece hoje.'}</h1>
    <p class="muted">${ORDER.length} idiomas, sem o que você já fala (${NATIVE.label(NAT)}). 30 aulas por idioma, do A1 ao C1, com áudio nativo, exercícios e treino de pronúncia. São 10 a 15 minutos por aula.</p>
    <a class="card story-cta" href="jogo.html"><span class="sc-k">Novo · Modo história</span><b>Fala em Cena: aprenda jogando</b><span class="muted small">Viva a primeira semana da Lia num país novo: imigração, mercadinho, café, metrô e trabalho. Clique no cenário, escolha as falas e ouça tudo.</span><span class="btn primary">${materialIcon('play_arrow')} Jogar</span></a>
    ${hero}
    <div class="section-title"><h2>Idiomas</h2><span class="muted small">por importância no mercado de tecnologia</span></div>
    <div class="lang-list">${list}</div>
    <details class="card why-order"><summary>Por que essa ordem?</summary>
      <p>É uma estimativa minha, não um ranking oficial. Considerei três fatores: o tamanho das economias onde o idioma é falado, o peso desses países no mercado de tecnologia e a procura por profissionais estrangeiros. O inglês vem primeiro porque é a língua comum da tecnologia. A língua que você marcou em ${materialIcon('translate')} sai da lista, porque não faz sentido aprender o que você já fala.</p>
      <p>Uma aula por dia leva você ao fim do C1 em cerca de 1 mês por idioma. Para chegar à fluência de verdade, some a isso conversação e conteúdo real, como podcasts, vídeos e reuniões.</p>
    </details></div>`;
}

/* ---------- curso ---------- */
function viewCourse(lang) {
  const L = LANGS[lang]; if (!L) return go('#/');
  setAccent(lang); S.last = lang; save();
  const nx = nextLesson(lang), mist = mistakesOf(lang).length, p = S.progress[lang] || {};
  const levels = CUR.map(lv => `<section class="level">
      <div class="level-head"><span class="level-code">${lv.code}</span><h2>${lv.name}</h2></div>
      <div class="lessons">${lv.lessons.map((les, i) => {
        const k = lessonKey(lv.id, i), done = p[k], isNext = nx && nx.lv === lv.id && nx.i === i;
        return `<a class="card lesson ${done ? 'done' : ''} ${isNext ? 'next' : ''}" ${done ? `data-score="${done.score}%"` : ''} href="#/l/${lang}/${lv.id}/${i}">
          <span class="n">Aula ${i + 1}</span><span class="t">${esc(les.title)}</span><span class="d">${esc(les.desc)}</span></a>`;
      }).join('')}</div></section>`).join('');
  $app.innerHTML = `<div class="wrap">${topBar()}
    <a class="back" href="#/">${materialIcon('arrow_back')} Todos os idiomas</a>
    <div class="card course-head">
      <span class="badge" style="width:58px;height:58px;font-size:26px">${L.badge}</span>
      <div class="grow"><h1 style="margin:0">${L.name}</h1>
        <div class="stats"><span>${doneCount(lang)}/${totalLessons} aulas</span><span>Voz: ${L.voice}</span>${L.rom ? `<span>${L.romName}</span>` : ''}</div>
        <div class="bar"><i style="width:${pctOf(lang)}%"></i></div></div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
      ${nx ? `<a class="btn primary" href="#/l/${lang}/${nx.lv}/${nx.i}">${materialIcon('play_arrow')} ${doneCount(lang) ? 'Continuar' : 'Começar'}: ${esc(levelById(nx.lv).lessons[nx.i].title)}</a>` : `<span class="chip">${materialIcon('celebration')} Curso concluído</span>`}
      ${mist ? `<a class="btn" href="#/r/${lang}">${materialIcon('replay')} Revisar erros (${mist})</a>` : ''}
    </div>
    ${levels}</div>`;
}

/* ---------- aula ---------- */
let P = null; // estado da aula em andamento
function viewLesson(lang, lv, li) {
  const L = LANGS[lang], level = levelById(lv), les = level && level.lessons[+li];
  if (!L || !les) return go('#/');
  setAccent(lang); S.last = lang; save();
  li = +li;
  const items = les.items.map((it, ii) => ({ it, key: itemKey(lv, li, ii), pool: les.items }));
  P = { lang, lv, li, les, items, phase: 'learn', review: false };
  loadAudio(lang, lv);
  renderLearn();
}
function viewReview(lang) {
  const L = LANGS[lang]; if (!L) return go('#/');
  setAccent(lang);
  const keys = shuffle(mistakesOf(lang)).slice(0, 12);
  if (!keys.length) { toast('Nenhum erro para revisar 👏'); return go(`#/c/${lang}`); }
  const items = keys.map(key => { const [lv, li] = key.split('-'); return { it: getItem(key), key, pool: levelById(lv).lessons[+li].items }; });
  P = { lang, items, review: true, les: { title: 'Revisão dos erros' } };
  startPractice();
}

function playerTop(pct) {
  const exitTo = `#/c/${P.lang}`;
  return `<div class="player-top"><a class="icon-btn" href="${exitTo}" aria-label="Sair da aula" data-act="exit">${materialIcon('close')}</a>
    <div class="progress"><i style="width:${pct}%"></i></div><span class="chip">${LANGS[P.lang].badge}</span></div>`;
}
function stepsBar(on) {
  const steps = [['learn', '1 · Aprender'], ['practice', '2 · Praticar']]; if (SR || MIC) steps.push(['speak', '3 · Falar']);
  return `<div class="steps">${steps.map(([k, t]) => `<span class="${k === on ? 'on' : ''}">${t}</span>`).join('')}</div>`;
}

function renderLearn() {
  const { lang, les, items } = P, L = LANGS[lang], note = les.notes[lang];
  const showRom = S.settings.rom && L.rom;
  $app.innerHTML = `<div class="player">${playerTop(5)}${stepsBar('learn')}
    <span class="muted small">${levelById(P.lv).code} · Aula ${P.li + 1}</span>
    <h1 style="margin-top:2px">${esc(les.title)}</h1><p class="muted" style="margin-top:0">${esc(les.desc)} Ouça cada frase e repita em voz alta.</p>
    ${note ? `<div class="tip"><b>${materialIcon('lightbulb')} Dica</b>${esc(note)}</div>` : ''}
    <div class="phrases">${items.map(({ it, key }, i) => `<div class="card phrase" data-key="${key}" tabindex="0">
      <button class="play" aria-label="Ouvir">${ICON_PLAY}</button>
      <div><div class="tgt" lang="${L.tts}">${esc(tgt(it, lang))}</div>${showRom ? `<div class="rom">${esc(rom(it, lang))}</div>` : ''}<div class="mean">${esc(mean(it, lang))}</div></div>
      <button class="slow" data-slow="${key}" title="Ouvir devagar" aria-label="Ouvir devagar">${materialIcon('slow_motion_video')}</button></div>`).join('')}</div>
    <div style="margin-top:14px"><button class="btn" data-act="playall">${materialIcon('play_arrow')} Ouvir todas</button></div></div>
    <div class="bottom"><div class="in"><span class="grow muted small hide-sm">Dica: clique numa frase para ouvir</span>
      <button class="btn primary" data-act="to-practice" style="min-width:180px">Praticar ${materialIcon('arrow_forward')}</button></div></div>`;
  $app.querySelectorAll('.phrase').forEach(el => {
    el.addEventListener('click', e => { if (e.target.closest('.slow')) return; play(lang, el.dataset.key, { el }); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(lang, el.dataset.key, { el }); } });
  });
  $app.querySelectorAll('[data-slow]').forEach(b => b.addEventListener('click', () => play(lang, b.dataset.slow, { slow: true, el: b.closest('.phrase') })));
}
async function playAll() {
  const els = [...$app.querySelectorAll('.phrase')], token = P.playToken = Symbol();
  for (const el of els) { if (P.playToken !== token) return; await play(P.lang, el.dataset.key, { el }); await new Promise(r => setTimeout(r, 450)); }
}

/* exercícios */
function buildQueue() {
  const { lang, items } = P, spaced = !['zh', 'ja'].includes(lang);
  const kinds = ['listen', 'read', 'write'];
  return shuffle(items).map((x, i) => {
    let kind = kinds[i % 3];
    if (kind === 'write' && spaced) { const n = splitWords(tgt(x.it, lang)).length; if (n >= 3 && n <= 12) kind = 'build'; }
    return { ...x, kind };
  });
}
function startPractice() {
  stopAudio();
  P.phase = 'practice'; P.queue = buildQueue(); P.total = P.queue.length; P.pos = 0; P.firstTry = 0; P.seen = new Set(); P.wrongKeys = new Set();
  renderQ();
}
function distractors(x, n, field) {
  const own = field(x.it);
  const pool = shuffle(x.pool.filter(o => field(o) !== own));
  return pool.slice(0, n);
}
function renderQ() {
  const q = P.queue[P.pos]; if (!q) return P.review ? finishReview() : ((SR || MIC) ? startSpeak() : finishLesson());
  const { lang } = P, L = LANGS[lang];
  P.answered = false; P.choice = null; P.built = [];
  const pct = 5 + Math.round(P.pos / (P.queue.length) * ((SR || MIC) && !P.review ? 70 : 90));
  let body = '';
  const showRom = S.settings.rom && L.rom;
  if (q.kind === 'listen') {
    const opts = shuffle([q.it, ...distractors(q, 3, it => tgt(it, lang))]);
    q.opts = opts; q.correct = opts.indexOf(q.it);
    body = `<div class="q-kind">Ouça e escolha</div>
      <button class="big-play" data-act="replay" aria-label="Ouvir de novo">${ICON_SOUND}</button><button class="slow" data-act="replay-slow" title="Devagar">${materialIcon('slow_motion_video')}</button>
      <div class="options">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span lang="${L.tts}">${esc(tgt(o, lang))}${showRom ? `<small>${esc(rom(o, lang))}</small>` : ''}</span></button>`).join('')}</div>`;
  } else if (q.kind === 'read') {
    const opts = shuffle([q.it, ...distractors(q, 3, it => mean(it, lang))]);
    q.opts = opts; q.correct = opts.indexOf(q.it);
    body = `<div class="q-kind">O que significa?</div>
      <div class="q-prompt" lang="${L.tts}">${esc(tgt(q.it, lang))}</div>${showRom ? `<div class="rom" style="margin-bottom:14px">${esc(rom(q.it, lang))}</div>` : '<div style="height:10px"></div>'}
      <div class="options">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span>${esc(mean(o, lang))}</span></button>`).join('')}</div>`;
  } else if (q.kind === 'write') {
    const opts = shuffle([q.it, ...distractors(q, 3, it => tgt(it, lang))]);
    q.opts = opts; q.correct = opts.indexOf(q.it);
    body = `<div class="q-kind">Como se diz?</div><div class="q-prompt">${esc(mean(q.it, lang))}</div><div style="height:10px"></div>
      <div class="options">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span lang="${L.tts}">${esc(tgt(o, lang))}${showRom ? `<small>${esc(rom(o, lang))}</small>` : ''}</span></button>`).join('')}</div>`;
  } else { // build
    const words = splitWords(tgt(q.it, lang));
    const extra = shuffle(distractors(q, 4, it => tgt(it, lang)).flatMap(o => splitWords(tgt(o, lang)))).filter(w => !words.includes(w)).slice(0, 3);
    q.words = words; q.tiles = shuffle([...words, ...extra]);
    body = `<div class="q-kind">Monte a frase</div><div class="q-prompt">${esc(mean(q.it, lang))}</div>
      <div class="answer-line" id="line"></div>
      <div class="bank">${q.tiles.map((w, i) => `<button class="tile" data-t="${i}" lang="${L.tts}">${esc(w)}</button>`).join('')}</div>`;
  }
  const label = P.review ? 'Revisão' : `${P.pos + 1} de ${P.queue.length}`;
  $app.innerHTML = `<div class="player">${playerTop(pct)}${P.review ? '' : stepsBar('practice')}
    <span class="muted small">${label}</span>${body}</div>
    <div class="bottom" id="bottom"><div class="in"><div class="grow" id="fb"><span class="muted small hide-sm">Atalhos: <kbd>1</kbd>–<kbd>4</kbd> escolhem, <kbd>Enter</kbd> confirma</span></div>
      <button class="btn primary" id="check" disabled style="min-width:160px">Verificar</button></div></div>`;
  if (q.kind === 'listen') setTimeout(() => play(lang, q.key), 250);
  $app.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => selectOpt(+b.dataset.i)));
  $app.querySelectorAll('.tile').forEach(b => b.addEventListener('click', () => tapTile(b)));
  document.getElementById('check').addEventListener('click', onCheck);
}
function selectOpt(i) {
  if (P.answered) return;
  P.choice = i;
  $app.querySelectorAll('.opt').forEach(b => b.classList.toggle('sel', +b.dataset.i === i));
  document.getElementById('check').disabled = false;
}
function tapTile(b) {
  if (P.answered) return;
  const q = P.queue[P.pos], line = document.getElementById('line');
  if (b.closest('#line')) { // remover da linha
    const src = $app.querySelector(`.bank .tile[data-t="${b.dataset.t}"]`); src && src.classList.remove('used');
    P.built = P.built.filter(t => t !== +b.dataset.t); b.remove();
  } else {
    b.classList.add('used'); P.built.push(+b.dataset.t);
    const c = b.cloneNode(true); c.classList.remove('used'); c.addEventListener('click', () => tapTile(c)); line.appendChild(c);
  }
  document.getElementById('check').disabled = P.built.length === 0;
  P.choice = P.built.map(t => q.tiles[t]).join(' ');
}
function onCheck() {
  const q = P.queue[P.pos];
  if (P.answered) return next();
  if (P.choice === null || P.choice === '') return;
  P.answered = true;
  const ok = q.kind === 'build' ? P.choice === q.words.join(' ') : P.choice === q.correct;
  if (q.kind !== 'build') $app.querySelectorAll('.opt').forEach(b => { b.disabled = true; const i = +b.dataset.i; if (i === q.correct) b.classList.add('right'); else if (i === P.choice) b.classList.add('wrong'); });
  const first = !P.seen.has(q.key); P.seen.add(q.key);
  const mk = S.mistakes[P.lang] = S.mistakes[P.lang] || {};
  if (ok) {
    if (first) P.firstTry++;
    if (P.review || !first) { if (mk[q.key] && --mk[q.key] <= 0) delete mk[q.key]; }
  } else {
    P.wrongKeys.add(q.key); mk[q.key] = (mk[q.key] || 0) + 1;
    P.queue.push({ ...q, kind: q.kind === 'build' ? 'write' : q.kind }); // repete no fim
  }
  save(); sfx(ok);
  const L = LANGS[P.lang];
  const bottom = document.getElementById('bottom'); bottom.classList.add(ok ? 'ok' : 'bad');
  document.getElementById('fb').innerHTML = `<div class="fb-title">${ok ? pick(['Muito bem!', 'Isso!', 'Perfeito!', 'Mandou bem!']) : 'Quase. A resposta certa é:'}</div>
    <div class="fb-detail"><span lang="${L.tts}"><b>${esc(tgt(q.it, P.lang))}</b></span>${S.settings.rom && L.rom ? ` · ${esc(rom(q.it, P.lang))}` : ''} · ${esc(mean(q.it, P.lang))}</div>`;
  const btn = document.getElementById('check'); btn.textContent = 'Continuar'; btn.disabled = false; btn.focus();
  play(P.lang, q.key);
}
const pick = a => a[Math.floor(Math.random() * a.length)];
// junta pontuação solta (francês: "ici ?") à palavra anterior
function splitWords(t) { return t.split(/\s+/).reduce((acc, w) => { if (/^[?!:;»…]+$/.test(w) && acc.length) acc[acc.length - 1] += ' ' + w; else acc.push(w); return acc; }, []); }
function next() { P.pos++; renderQ(); }

/* falar */
function startSpeak() {
  P.phase = 'speak'; P.speakList = shuffle(P.items).slice(0, 3); P.speakPos = 0; P.spoken = 0; renderSpeak();
}
function renderSpeak(msg = '') {
  const x = P.speakList[P.speakPos]; if (!x) return finishLesson();
  const { lang } = P, L = LANGS[lang], recMode = srBroken;
  $app.innerHTML = `<div class="player">${playerTop(80 + P.speakPos * 6)}${stepsBar('speak')}
    <span class="muted small">Frase ${P.speakPos + 1} de ${P.speakList.length}</span>
    <div class="q-kind">${recMode ? 'Grave e compare' : 'Fale em voz alta'}</div>
    <div class="q-prompt" lang="${L.tts}">${esc(tgt(x.it, lang))}</div>
    ${S.settings.rom && L.rom ? `<div class="rom">${esc(rom(x.it, lang))}</div>` : ''}<div class="mean">${esc(mean(x.it, lang))}</div>
    <div class="mic-row">
      <button class="mic-big" id="mic" aria-label="${recMode ? 'Gravar minha voz' : 'Falar'}">${materialIcon('mic')}</button>
      <div class="meter" id="meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <button class="btn" data-act="speak-hear">${ICON_PLAY} Ouvir modelo</button></div>
    <div id="speakfb" class="speakfb">${msg || `<span class="muted">${recMode ? 'Toque no microfone, leia a frase e toque de novo para parar. Depois compare com o modelo.' : 'Toque no microfone e leia a frase. Eu dou uma nota para a sua pronúncia.'}</span>`}</div>
    <div class="small muted" style="margin-top:8px">${recMode ? (SR && !isBrave ? '<a href="#" data-act="speak-mode-auto">Tentar a nota automática de novo</a>' : '') : '<a href="#" data-act="speak-mode-rec">Não está funcionando? Use o modo gravação</a>'}</div></div>
    <div class="bottom"><div class="in"><span class="grow muted small hide-sm">${recMode ? 'Modo gravação: você compara e avalia.' : 'Nota automática de pronúncia.'}</span>
      <button class="btn ghost" data-act="speak-skip">Pular</button><button class="btn primary" data-act="speak-next">Próxima ${materialIcon('arrow_forward')}</button></div></div>`;
  const micBtn = document.getElementById('mic'), meter = document.getElementById('meter'), fb = document.getElementById('speakfb');
  micBtn.addEventListener('click', () => recMode ? recordTurn(x, micBtn, meter, fb) : recognizeTurn(x, micBtn, meter, fb));
  setTimeout(() => play(lang, x.key), 250);
}
async function recognizeTurn(x, btn, meter, fb) {
  if (btn.classList.contains('on')) return;
  const { lang } = P;
  btn.classList.add('on'); meter.classList.add('on'); fb.innerHTML = '<span class="muted">Abrindo o microfone…</span>';
  try {
    const alts = await listen(lang, (st, text) => {
      if (st === 'listening') fb.innerHTML = '<b>Ouvindo…</b> <span class="muted">fale agora</span>';
      else if (st === 'speech') { meter.dataset.heard = '1'; meter.style.setProperty('--lvl', .7); fb.innerHTML = '<b>Captei sua voz…</b>'; }
      else if (st === 'interim') { meter.style.setProperty('--lvl', .4 + Math.random() * .5); fb.innerHTML = `<span class="muted">“${esc(text)}”</span>`; }
    });
    meter.style.setProperty('--lvl', 0);
    const best = Math.max(...alts.map(a => similarity(a, tgt(x.it, lang))));
    const ok = best >= 0.7; sfx(ok); if (ok && !x._ok) { x._ok = true; P.spoken++; }
    fb.innerHTML = ok ? `<div class="fb-title" style="color:var(--ok)">Ótima pronúncia! (${Math.round(best * 100)}%)</div><div class="small muted">Entendi: “${esc(alts[0])}”</div>`
      : `<div class="fb-title" style="color:var(--bad)">Tente de novo (${Math.round(best * 100)}%)</div><div class="small muted">Entendi: “${esc(alts[0])}”. Ouça o modelo e repita mais devagar.</div>`;
  } catch (err) {
    if (SR_BROKEN.includes(err)) { srBroken = true; return renderSpeak(`<span style="color:var(--bad)">${esc(micErrorText(err))}</span>`); }
    fb.innerHTML = `<span style="color:var(--bad)">${esc(micErrorText(err))}</span>`;
  } finally { btn.classList.remove('on'); meter.classList.remove('on'); }
}
let recState = null;
async function recordTurn(x, btn, meter, fb) {
  if (recState) { recState.stop(); return; }
  if (!MIC || !window.MediaRecorder) { fb.innerHTML = `<span style="color:var(--bad)">Este navegador não permite gravar áudio. Use o Chrome, o Edge ou o Safari atualizados.</span>`; return; }
  stopAudio();
  let mic;
  fb.innerHTML = '<span class="muted">Abrindo o microfone… se o navegador perguntar, toque em Permitir.</span>';
  try { mic = await openMic(meter); } catch (e) { fb.innerHTML = `<span style="color:var(--bad)">${esc(micErrorText(e.name))}</span>`; return; }
  const chunks = [], rec = new MediaRecorder(mic.stream);
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  btn.classList.add('on'); meter.classList.add('on'); delete meter.dataset.heard;
  fb.innerHTML = '<b>Gravando…</b> <span class="muted">leia a frase e toque no microfone para parar</span>';
  const auto = setTimeout(() => recState && recState.stop(), 10000);
  recState = { stop: () => { clearTimeout(auto); if (rec.state !== 'inactive') rec.stop(); } };
  rec.onstop = () => {
    const heard = meter.dataset.heard === '1';
    mic.close(); recState = null; btn.classList.remove('on'); meter.classList.remove('on');
    const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
    if (P.myRec) URL.revokeObjectURL(P.myRec); P.myRec = url;
    fb.innerHTML = `${heard ? '' : '<div class="small" style="color:var(--bad);margin-bottom:6px">O microfone captou pouco som. Se a gravação ficar muda, confira se o microfone certo está selecionado no sistema.</div>'}
      <div class="compare"><button class="btn" data-act="hear-me">${materialIcon('play_arrow')} Minha voz</button><button class="btn" data-act="speak-hear">${materialIcon('play_arrow')} Modelo</button></div>
      <div class="small muted" style="margin:10px 0 6px">Como ficou?</div>
      <div class="compare"><button class="btn" data-act="self-ok">${materialIcon('thumb_up')} Ficou parecido</button><button class="btn ghost" data-act="self-retry">${materialIcon('replay')} Gravar de novo</button></div>`;
    new Audio(url).play().catch(() => {});
  };
  rec.start();
}

/* resultado */
function finishLesson() {
  stopAudio();
  const score = Math.round(P.firstTry / P.total * 100);
  const stars = score >= 90 ? 3 : score >= 70 ? 2 : 1;
  const xp = 10 + Math.round(score / 10) + (P.spoken || 0) * 2;
  const k = lessonKey(P.lv, P.li), prog = S.progress[P.lang] = S.progress[P.lang] || {};
  if (!prog[k] || prog[k].score < score) prog[k] = { score, stars, at: Date.now() };
  award(xp);
  const nx = nextLesson(P.lang), wrong = P.wrongKeys.size;
  $app.innerHTML = `<div class="player">${playerTop(100)}
    <div class="result"><div class="muted">Aula concluída</div>
      <div class="score">${score}%</div><div class="stars">${materialIcon('star').repeat(stars)}<span style="opacity:.25">${materialIcon('star').repeat(3 - stars)}</span></div>
      <div class="chips" style="justify-content:center;flex-wrap:wrap"><span class="chip">${materialIcon('star')} +${xp} XP</span><span class="chip">${materialIcon('local_fire_department')} ${S.streak} ${S.streak === 1 ? 'dia' : 'dias'}</span>${P.spoken ? `<span class="chip">${materialIcon('mic')} ${P.spoken} frases faladas</span>` : ''}</div>
      <p class="muted" style="margin-top:18px">${score >= 90 ? 'Excelente! Você está pronto para a próxima.' : score >= 70 ? 'Bom trabalho! Revise os erros para fixar.' : 'Vale refazer esta aula antes de avançar.'}</p>
      <div class="result-actions">
        ${nx ? `<a class="btn primary block" href="#/l/${P.lang}/${nx.lv}/${nx.i}">Próxima aula: ${esc(levelById(nx.lv).lessons[nx.i].title)} ${materialIcon('arrow_forward')}</a>` : `<a class="btn primary block" href="#/c/${P.lang}">${materialIcon('celebration')} Curso concluído</a>`}
        ${wrong ? `<a class="btn block" href="#/r/${P.lang}">${materialIcon('replay')} Revisar ${wrong} ${wrong === 1 ? 'erro' : 'erros'}</a>` : ''}
        <a class="btn ghost block" href="#/l/${P.lang}/${P.lv}/${P.li}">Refazer aula</a>
        <a class="btn ghost block" href="#/c/${P.lang}">Voltar ao curso</a>
      </div></div></div>`;
}
function finishReview() {
  award(5 + P.firstTry);
  const left = mistakesOf(P.lang).length;
  $app.innerHTML = `<div class="player">${playerTop(100)}<div class="result"><div class="muted">Revisão concluída</div>
    <div class="score">${P.firstTry}/${P.total}</div><p class="muted">${left ? `Ainda faltam ${left} itens para dominar.` : 'Você zerou seus erros. 👏'}</p>
    <div class="result-actions">${left ? `<a class="btn primary block" href="#/r/${P.lang}?${Date.now()}">Revisar mais</a>` : ''}<a class="btn block" href="#/c/${P.lang}">Voltar ao curso</a></div></div></div>`;
}

/* ---------- ajustes ---------- */
function openSettings() {
  const s = S.settings, bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-label="Ajustes"><h2>Ajustes</h2>
    <div class="row"><span>Velocidade do áudio<br><span class="muted small" id="rv">${s.rate.toFixed(2)}×</span></span><input type="range" id="rate" min="0.6" max="1.3" step="0.05" value="${s.rate}"></div>
    <div class="row"><span>Mostrar romanização<br><span class="muted small">Pinyin no mandarim e romaji no japonês</span></span><input type="checkbox" class="switch" id="rom" ${s.rom ? 'checked' : ''}></div>
    <div class="row"><span>Sons de acerto e erro</span><input type="checkbox" class="switch" id="sfx" ${s.sfx ? 'checked' : ''}></div>
    <div class="row"><span>Zerar progresso<br><span class="muted small">Apaga aulas feitas, XP e sequência neste navegador</span></span><button class="btn" id="reset" style="color:var(--bad)">Zerar</button></div>
    <p class="muted small">Seu progresso fica salvo só neste navegador.</p>
    <button class="btn primary block" id="close">Fechar</button></div>`;
  document.body.appendChild(bg);
  const close = () => { bg.remove(); route(); };
  bg.addEventListener('click', e => { if (e.target === bg) close(); });
  bg.querySelector('#close').onclick = close;
  bg.querySelector('#rate').oninput = e => { s.rate = +e.target.value; bg.querySelector('#rv').textContent = s.rate.toFixed(2) + '×'; save(); };
  bg.querySelector('#rom').onchange = e => { s.rom = e.target.checked; save(); };
  bg.querySelector('#sfx').onchange = e => { s.sfx = e.target.checked; save(); };
  bg.querySelector('#reset').onclick = () => { if (confirm('Apagar todo o progresso deste navegador?')) { S = { ...defaults, settings: s }; save(); toast('Progresso zerado'); close(); } };
}

/* ---------- eventos globais ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (act === 'settings') openSettings();
  else if (act === 'playall') playAll();
  else if (act === 'to-practice') startPractice();
  else if (act === 'replay') play(P.lang, P.queue[P.pos].key);
  else if (act === 'replay-slow') play(P.lang, P.queue[P.pos].key, { slow: true });
  else if (act === 'speak-hear') play(P.lang, P.speakList[P.speakPos].key);
  else if (act === 'speak-next' || act === 'speak-skip') { P.speakPos++; renderSpeak(); }
  else if (act === 'speak-mode-rec') { e.preventDefault(); srBroken = true; renderSpeak(); }
  else if (act === 'speak-mode-auto') { e.preventDefault(); srBroken = false; renderSpeak(); }
  else if (act === 'hear-me' && P.myRec) { stopAudio(); new Audio(P.myRec).play().catch(() => {}); }
  else if (act === 'self-retry') document.getElementById('mic').click();
  else if (act === 'self-ok') { const x = P.speakList[P.speakPos]; if (!x._ok) { x._ok = true; P.spoken++; } sfx(true); P.speakPos++; renderSpeak(); }
  else if (act === 'exit' && P && P.phase === 'practice' && P.pos > 0 && !confirm('Sair da aula? O progresso desta aula será perdido.')) e.preventDefault();
});
document.addEventListener('keydown', e => {
  if (!P || !document.getElementById('check') || e.target.matches('input,textarea')) return;
  if (e.key === 'Enter') { e.preventDefault(); onCheck(); }
  else if (/^[1-4]$/.test(e.key) && !P.answered && $app.querySelector('.opt')) selectOpt(+e.key - 1);
  else if (e.key === ' ' && P.queue && P.queue[P.pos] && P.queue[P.pos].kind === 'listen') { e.preventDefault(); play(P.lang, P.queue[P.pos].key); }
});

/* ---------- rotas ---------- */
const go = h => { location.hash = h; };
function route() {
  stopAudio(); if (recState) recState.stop(); window.scrollTo(0, 0);
  const parts = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
  if (parts[0] !== 'l' && parts[0] !== 'r') P = null;
  if (parts[0] === 'c') viewCourse(parts[1]);
  else if (parts[0] === 'l') viewLesson(parts[1], parts[2], parts[3]);
  else if (parts[0] === 'r') viewReview(parts[1]);
  else viewHome();
}
window.addEventListener('hashchange', route);
route();
})();
