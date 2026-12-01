/* Fala em Cena — jogo point-and-click para aprender idiomas. Vanilla JS, sem dependências. */
(() => {
const ST = window.STORY, LANGS = window.LANGS, ORDER = window.LANG_ORDER, ART = window.ART;
const $g = document.getElementById('game');
const KEY = 'fec-game-v1', APPKEY = 'fluente-v1';
const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- mundo ---------- */
/* língua que a pessoa fala: some da lista de destinos e vira a língua das legendas */
const NAT = window.NATIVE ? NATIVE.get() : 'pt', UI = NAT === 'pt' ? 'pt' : 'en';
const ORDER_L = ORDER.filter(k => k !== NAT);
const EN = {
  'Temporada 1': 'Season 1', 'Aprenda idiomas vivendo a história.': 'Learn languages by living the story.', 'Continuar': 'Continue', 'Temporada concluída': 'Season complete',
  'Jogue de novo ou troque de destino': 'Play again or change destination', 'Novo jogo': 'New game', 'Escolha para onde a Lia vai': 'Choose where Lia goes', 'Episódios': 'Episodes',
  'Temporada 1 · Primeira semana': 'Season 1 · First week', 'Trocar de destino': 'Change destination', 'Destinos': 'Destinations', 'Personagens': 'Characters',
  'Lia, Kai, Celeste e companhia': 'Lia, Kai, Celeste and friends', 'Ajustes': 'Settings', 'Legendas, velocidade e sons': 'Subtitles, speed and sound', 'Aulas rápidas': 'Quick lessons',
  '30 aulas por idioma, com exercícios': '30 lessons per language, with exercises', 'dia': 'day', 'dias': 'days', 'Sobre o jogo': 'About the game', 'Eu falo': 'I speak',
  'Galeria de arte': 'Art gallery', 'Cenários e personagens': 'Scenes and characters',
  'A língua que você já fala some da lista de destinos': 'Your language is removed from the destinations', 'Menu': 'Menu', 'Novo destino': 'New destination',
  'Para onde a Lia vai se mudar?': 'Where is Lia moving to?', 'O idioma da cidade é o idioma que você vai aprender. A história é a mesma; as pessoas, as vozes e os preços mudam.': "The city's language is the language you'll learn. The story is the same; the people, voices and prices change.",
  'episódios': 'episodes', 'Mais pedido em tech': 'Top pick in tech', 'Novo': 'New', 'Jogar de novo': 'Play again', 'Jogar': 'Play', 'Termine o anterior': 'Finish the previous one',
  'trocar': 'change', 'Primeira semana em': 'First week in', 'Elenco': 'Cast', 'Quem entra em cena': 'Who takes the stage', 'Pausar': 'Pause', 'Legendas': 'Subtitles',
  'Frases deste episódio': 'Phrases in this episode', 'Mochila': 'Backpack', 'Episódio': 'Episode', 'Missão': 'Mission', 'Toque para continuar': 'Tap to continue', 'Nova missão': 'New mission',
  'Clique no cenário:': 'Click on the scene:', '(você)': '(you)', 'Ouvir': 'Listen', 'Devagar': 'Slow', 'Tradução': 'Translation', 'Desafio de escuta:': 'Listening challenge:',
  'ouça (sem legenda) e responda. Pode repetir quantas vezes quiser.': 'listen (no subtitles) and answer. Replay as often as you like.', 'Pergunta': 'Question',
  'Escolha uma resposta e confirme.': 'Pick an answer and confirm.', 'Responder': 'Answer', 'Sua vez:': 'Your turn:', 'O que a Lia diz?': 'What does Lia say?',
  'Clique numa fala para ouvir. Depois confirme.': 'Click a line to hear it. Then confirm.', 'Dizer isso': 'Say this', 'Ouvido afiado!': 'Sharp ears!', 'Isso mesmo!': 'Exactly!',
  'Entendeu tudo!': 'You got it!', 'Não foi isso. Ouça de novo, mais devagar.': 'Not that. Listen again, more slowly.', 'Lia pensa…': 'Lia thinks…',
  'Vou tentar outra.': "I'll try another one.", 'Clique num item para ouvir o nome. Depois pegue.': 'Click an item to hear its name. Then take it.', 'Mostrar figuras': 'Show pictures',
  'As etiquetas estão no idioma local.': 'The labels are in the local language.', 'Pegar': 'Take', 'Você pegou:': 'You took:', 'Achou!': 'Found it!', 'Esse é': "That's",
  'Procure outro.': 'Try another one.', 'Episódio concluído': 'Episode complete', 'de primeira': 'first try', 'frases': 'phrases', 'Próximo episódio:': 'Next episode:',
  'Fim da temporada': 'End of season', 'Rever frases': 'Review phrases', 'Fechar': 'Close', 'Frases deste episódio': 'Phrases in this episode',
  'As frases aparecem aqui conforme a história avança.': 'Phrases show up here as the story goes on.', 'Mochila da Lia': "Lia's backpack",
  'Os itens que você pega nas cenas ficam aqui, com o nome no idioma local.': 'Items you pick up in the scenes stay here, named in the local language.', 'Pausa': 'Paused',
  'Legendas, velocidade, sons': 'Subtitles, speed, sound', 'Recomeçar episódio': 'Restart episode', 'Menu principal': 'Main menu', 'Idioma + tradução': 'Language + translation',
  'Só o idioma (tradução num toque)': 'Language only (translation on tap)', 'Sem texto: só o áudio': 'No text: audio only', 'Legendas:': 'Subtitles:',
  'Comece com tradução. Quando ficar fácil, desligue: é o treino de “anime sem legenda”.': 'Start with translation. When it gets easy, turn it off: that\'s the “anime without subtitles” training.',
  'Velocidade da fala': 'Speech speed', 'Romanização': 'Romanization', 'Pinyin no mandarim, romaji no japonês': 'Pinyin for Mandarin, romaji for Japanese', 'Efeitos sonoros': 'Sound effects',
  'Pronto': 'Done', 'Termine o episódio anterior para liberar este.': 'Finish the previous episode to unlock this one.', 'Entenda:': 'Understand:',
  'Geladeira': 'Fridge', 'Cardápio': 'Menu', 'Balcão': 'Counter', 'Placas': 'Signs', 'Mesa': 'Desk', 'Agente': 'Officer', 'Funcionário': 'Attendant', 'Garçom': 'Waiter',
  'Qual língua você fala?': 'Which language do you speak?', 'Ela vira a língua das legendas e sai da lista do que aprender. Dá para mudar depois no menu.': "It becomes your subtitle language and is removed from what you can learn. You can change it later in the menu.",
  'Escolher destino': 'Choose destination', 'idiomas': 'languages', 'Agora:': 'Now:',
};
const T = s => UI === 'pt' ? s : (EN[s] || s);
const tx = s => UI === 'pt' || !s ? s : ((ST.en && ST.en[s]) || s); // textos da história
const langName = k => UI === 'pt' ? LANGS[k].name : (LANGS[k].nameEn || LANGS[k].name);
const CITY = UI === 'pt' ? { en: 'San Francisco', zh: 'Shenzhen', es: 'Cidade do México', de: 'Berlim', ja: 'Tóquio', fr: 'Paris', pt: 'Rio de Janeiro' }
  : { en: 'San Francisco', zh: 'Shenzhen', es: 'Mexico City', de: 'Berlin', ja: 'Tokyo', fr: 'Paris', pt: 'Rio de Janeiro' };
window.addEventListener('nativechange', () => location.reload());
const IMG = new Set(['lia', 'kai', 'celeste']); // retratos pintados disponíveis em assets/
// cenários: imagem pintada (img) ou ilustração vetorial (svg); pontos clicáveis em % da imagem
const SCENES = {
  store: { img: 'assets/mercado.webp', ar: 1250 / 833, spots: { npc: { x: 85, y: 44, label: 'Kai', icon: 'chat_bubble' }, fridge: { x: 49, y: 42, label: 'Geladeira', icon: 'search' } }, who: { kai: 'npc' }, focus: 60 },
  cafe: { img: 'assets/cafe.webp', ar: 1400 / 933, spots: { npc: { x: 83, y: 46, label: 'Kai', icon: 'chat_bubble' }, friend: { x: 59, y: 44, label: 'Celeste', icon: 'local_cafe' }, menu: { x: 38, y: 55, label: 'Cardápio', icon: 'search' }, counter: { x: 74, y: 38, label: 'Balcão', icon: 'search' } }, who: { kai: 'npc', celeste: 'friend' }, focus: 55 },
  airport: { svg: 'airport', ar: 16 / 9, spots: { npc: { x: 72, y: 46, label: 'Agente', icon: 'chat_bubble' } }, who: { agente: 'npc' }, sprites: { npc: 'agente' }, focus: 65 },
  metro: { svg: 'metro', ar: 16 / 9, spots: { npc: { x: 76, y: 48, label: 'Funcionário', icon: 'chat_bubble' }, signs: { x: 42, y: 19, label: 'Placas', icon: 'search' } }, who: { func: 'npc' }, sprites: { npc: 'func' }, focus: 60 },
  office: { svg: 'office', ar: 16 / 9, spots: { npc: { x: 64, y: 46, label: 'Celeste', icon: 'chat_bubble' }, desk: { x: 21, y: 58, label: 'Mesa', icon: 'search' } }, who: { celeste: 'npc' }, sprites: { npc: 'celeste' }, focus: 45 },
  restaurant: { svg: 'restaurant', ar: 16 / 9, spots: { npc: { x: 80, y: 46, label: 'Garçom', icon: 'chat_bubble' }, menu: { x: 57, y: 35, label: 'Cardápio', icon: 'search' } }, who: { garcom: 'npc' }, sprites: { npc: 'garcom' }, focus: 60 },
};
if (window.SCENE_ASSETS) Object.entries(window.SCENE_ASSETS).forEach(([k, v]) => Object.assign(SCENES[k], v)); // artes novas sobrescrevem
(window.PORTRAITS || []).forEach(k => IMG.add(k));
const COLORS = { lia: '#f0a43a', kai: '#3aa6a0', celeste: '#b0457a', agente: '#4c6ef5', func: '#f97316', garcom: '#8b8fa3' };
const MALE = { kai: 1, agente: 1, func: 1, garcom: 1 };
function pitchOf(who, lang) {
  if (lang === 'fr' && MALE[who]) return 1; // francês já tem vozes masculinas
  return { lia: 1.04, celeste: .95, kai: .9, agente: .87, func: .88, garcom: .9 }[who] || 1;
}
const portraitHTML = (who, cls = '') => {
  const k = ST.cast[who] ? ST.cast[who].img || who : who;
  return IMG.has(k) ? `<img class="${cls}" src="assets/${k}.webp" alt="">` : `<span class="${cls} vec">${ART.portrait(who === 'func' ? 'func' : who, 'neutral') || ''}</span>`;
};

/* ---------- estado ---------- */
const defaults = { lang: null, eps: {}, settings: { cc: 'both', rate: 1, sfx: true, rom: true, music: true } };
let S; try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = { ...defaults }; }
S.settings = Object.assign({}, defaults.settings, S.settings);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
function shared() { try { return JSON.parse(localStorage.getItem(APPKEY) || '{}'); } catch { return {}; } }
function award(xp) {
  const A = shared(), t = new Date().toISOString().slice(0, 10), y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  A.xp = (A.xp || 0) + xp;
  if (A.lastDay !== t) { A.streak = A.lastDay === y ? (A.streak || 0) + 1 : 1; A.lastDay = t; }
  try { localStorage.setItem(APPKEY, JSON.stringify(A)); } catch {}
  return A;
}
const epDone = (lang, id) => (S.eps[lang] || {})[id];
const unlocked = (lang, idx) => idx === 0 || !!epDone(lang, ST.episodes[idx - 1].id);
const nextEp = lang => ST.episodes.find(ep => !epDone(lang, ep.id));

/* ---------- textos ---------- */
const tgt = (line, lang) => line[lang];
const romOf = (line, lang) => !S.settings.rom ? '' : lang === 'ja' ? line.jar : lang === 'zh' ? line.zhr : '';
function subOf(line, lang) {
  if (lang === NAT) return '';
  if (NAT === 'pt') return typeof line.sub === 'string' ? line.sub : (line.sub && line.sub[lang]) || line.pt;
  if (NAT === 'en') return typeof line.sub_en === 'string' ? line.sub_en : (line.sub_en && line.sub_en[lang]) || line.en;
  return line.price ? line.price[lang] : line[NAT];
}
const meanOf = line => line[NAT] || line.pt; // significado de um item na língua da pessoa
const CHIP = NAT.toUpperCase();
const nameOf = (who, lang) => { const n = ST.cast[who] ? ST.cast[who].name : who; return typeof n === 'string' ? tx(n) : n[lang]; };
const IC = {
  sound: materialIcon('volume_up', 18),
  play: materialIcon('play_arrow', 14),
};

/* ---------- áudio ---------- */
const bundles = {}; let cur = null;
const loadBundle = lang => bundles[lang] || (bundles[lang] = fetch(`audio/story-${lang}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete bundles[lang]; return {}; }));
function stop() { if (cur) { const a = cur; cur = null; a.pause(); a.onended && a.onended(); } if (window.speechSynthesis) speechSynthesis.cancel(); document.querySelectorAll('.speaking').forEach(x => x.classList.remove('speaking')); }
async function say(line, { who = 'lia', slow = false, el = null } = {}) {
  stop();
  const lang = G ? G.lang : S.lang, b = await loadBundle(lang);
  const els = [el, who !== 'lia' && document.querySelector(`.spot[data-who="${who}"]`), document.querySelector('.dlg .face')].filter(Boolean);
  els.forEach(x => x.classList.add('speaking'));
  return new Promise(res => {
    const done = () => { els.forEach(x => x.classList.remove('speaking')); res(); };
    if (line.a && b[line.a]) {
      const a = new Audio('data:audio/mp4;base64,' + b[line.a]); cur = a;
      if (slow) { a.playbackRate = S.settings.rate * .72; a.preservesPitch = true; }
      else { a.playbackRate = S.settings.rate * pitchOf(who, lang); a.preservesPitch = false; a.webkitPreservesPitch = false; a.mozPreservesPitch = false; }
      a.onended = a.onerror = () => { if (cur === a) cur = null; a.onended = null; done(); };
      a.play().catch(done);
    } else if (window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance(tgt(line, lang)); u.lang = LANGS[lang].tts; u.rate = S.settings.rate * (slow ? .7 : 1);
      u.onend = u.onerror = done; speechSynthesis.speak(u);
    } else done();
  });
}
let actx;
function tone(notes, type = 'sine', gain = .12, gap = .1, len = .2) {
  if (!S.settings.sfx) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * gap; o.frequency.value = f; o.type = type;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + len + .02); });
  } catch {}
}
const sfx = {
  ok: () => tone([660, 880]), bad: () => tone([300, 220], 'triangle'), win: () => tone([523, 659, 784, 1047], 'sine', .12, .12, .3),
  click: () => tone([520], 'sine', .05, 0, .06), item: () => tone([784, 988, 1319], 'triangle', .08, .07, .16), quest: () => tone([440, 554, 659], 'sine', .08, .09, .2),
};

/* ---------- moldura ---------- */
function screen(html, cls = '') { stop(); $g.className = 'g ' + cls; $g.innerHTML = html; }
const bgImg = id => { const sc = SCENES[id]; return sc.img ? `<img src="${sc.img}" alt="">` : ART.scene(sc.svg); };
let toastT;
function toast(msg, kind = '') { const t = document.getElementById('toast'); t.className = 'show ' + kind; t.innerHTML = msg; clearTimeout(toastT); toastT = setTimeout(() => t.className = '', 2600); }

/* ---------- tela de título ---------- */
function viewTitle() {
  G = null;
  const lang = S.lang && S.lang !== NAT ? S.lang : null, nx = lang ? nextEp(lang) : null, A = shared();
  const idx = nx ? ST.episodes.indexOf(nx) : -1;
  const items = [];
  if (lang) items.push(nx ? [`#/e/${lang}/${nx.id}`, 'play_arrow', T('Continuar'), `Ep. ${idx + 1} · ${tx(nx.title)} · ${langName(lang)}`] : ['#/eps', 'star', T('Temporada concluída'), T('Jogue de novo ou troque de destino')]);
  else items.push([NATIVE.chosen() ? '#/destino' : '#/falo', 'play_arrow', T('Novo jogo'), T('Escolha para onde a Lia vai')]);
  items.push(['#/eps', 'movie', T('Episódios'), lang ? `${T('Primeira semana em')} ${CITY[lang]}` : T('Temporada 1 · Primeira semana')]);
  items.push(['#/destino', 'luggage', lang ? T('Trocar de destino') : T('Destinos'), lang ? `${T('Agora:')} ${langName(lang)} · ${CITY[lang]}` : `${ORDER_L.length} ${T('idiomas')}`]);
  items.push(['#/falo', 'translate', `${T('Eu falo')}: ${NATIVE.label(NAT)}`, T('A língua que você já fala some da lista de destinos')]);
  items.push(['#/elenco', 'theater_comedy', T('Personagens'), T('Lia, Kai, Celeste e companhia')]);
  items.push(['settings', 'settings', T('Ajustes'), T('Legendas, velocidade e sons')]);
  items.push(['aulas.html', 'menu_book', T('Aulas rápidas'), T('30 aulas por idioma, com exercícios')]);
  items.push(['ilustracoes.html', 'photo_library', T('Galeria de arte'), T('Cenários e personagens')]);
  screen(`<div class="title">
    <div class="title-bg">${bgImg('cafe')}</div><div class="title-shade"></div>
    <div class="title-in">
      <div class="logo"><span class="logo-k">${T('Temporada 1')}</span><h1>Fala <i>em</i> Cena</h1><p>${T('Aprenda idiomas vivendo a história.')}</p></div>
      <nav class="menu" role="menu">${items.map(([h, ic, t, d], i) => `<a class="mi ${i === 0 ? 'hero' : ''}" role="menuitem" ${h === 'settings' ? 'href="#" data-act="settings"' : `href="${h}"`}><span class="mi-ic">${materialIcon(ic)}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span></a>`).join('')}</nav>
      <div class="title-foot"><span>${materialIcon('star')} ${A.xp || 0} XP</span><span>${materialIcon('local_fire_department')} ${A.streak || 0} ${A.streak === 1 ? T('dia') : T('dias')}</span><a href="index.html">${T('Sobre o jogo')}</a></div>
    </div></div>`, 'on-title');
  const first = $g.querySelector('.mi'); first && first.focus({ preventScroll: true });
}

/* ---------- destino (idioma) ---------- */
function viewDestino() {
  G = null;
  if (S.lang === NAT) { S.lang = null; save(); }
  screen(`<div class="pick-screen"><div class="ps-bg">${bgImg('store')}</div><div class="title-shade"></div>
    <div class="ps-in"><div class="eps-top"><a class="back" href="#/">${materialIcon('arrow_back')} ${T('Menu')}</a><label class="native-pill">${materialIcon('translate')} ${T('Eu falo')} ${NATIVE.select()}</label></div>
      <span class="logo-k">${T('Novo destino')}</span><h2 class="ps-h">${T('Para onde a Lia vai se mudar?')}</h2>
      <p class="ps-p">${T('O idioma da cidade é o idioma que você vai aprender. A história é a mesma; as pessoas, as vozes e os preços mudam.')}</p>
      <div class="stamps">${ORDER_L.map((k, i) => { const L = LANGS[k], d = Object.keys(S.eps[k] || {}).length; return `<button class="stamp ${k === S.lang ? 'on' : ''}" data-lang="${k}" style="--c:${L.color}">
        <span class="st-badge">${L.badge}</span><span class="st-city">${CITY[k]}</span><b>${langName(k)}</b><small>${L.native}</small>
        <span class="st-prog">${d ? `${d}/6 ${T('episódios')}` : i === 0 ? T('Mais pedido em tech') : T('Novo')}</span></button>`; }).join('')}</div></div></div>`, 'on-menu');
}
/* primeira tela: qual língua você fala */
function viewFalo() {
  G = null;
  screen(`<div class="pick-screen"><div class="ps-bg">${bgImg('airport')}</div><div class="title-shade"></div>
    <div class="ps-in"><a class="back" href="#/">${materialIcon('arrow_back')} ${T('Menu')}</a>
      <span class="logo-k">Fala em Cena</span><h2 class="ps-h">${T('Qual língua você fala?')}</h2>
      <p class="ps-p">${T('Ela vira a língua das legendas e sai da lista do que aprender. Dá para mudar depois no menu.')}</p>
      <div class="stamps natives">${NATIVE.list.map(([c, n]) => `<button class="stamp ${c === NAT && NATIVE.chosen() ? 'on' : ''}" data-native="${c}" style="--c:${(LANGS[c] || {}).color || '#f0a43a'}"><span class="st-badge">${(LANGS[c] || {}).badge || c.toUpperCase()}</span><b>${n}</b></button>`).join('')}</div></div></div>`, 'on-menu');
}

/* ---------- episódios ---------- */
function viewEps() {
  G = null;
  if (!S.lang || S.lang === NAT) return go('#/destino');
  const lang = S.lang, L = LANGS[lang];
  document.documentElement.style.setProperty('--c', L.color);
  const cards = ST.episodes.map((ep, i) => {
    const d = epDone(lang, ep.id), open = unlocked(lang, i);
    return `<a class="epc ${d ? 'done' : ''} ${open ? '' : 'locked'}" href="${open ? `#/e/${lang}/${ep.id}` : '#/eps'}" ${open ? '' : 'data-act="locked"'}>
      <span class="epc-art">${bgImg(ep.bg)}</span>
      <span class="epc-n">${String(i + 1).padStart(2, '0')}</span>
      <span class="epc-b"><b>${esc(tx(ep.title))}</b><small>${esc(tx(ep.place))}</small><span class="epc-goal">${materialIcon('track_changes')} ${esc(tx(ep.goal))}</span>
        <span class="epc-foot">${d ? `<span class="stars">${materialIcon('star').repeat(d.stars)}<i>${materialIcon('star').repeat(3 - d.stars)}</i></span><span class="epc-act">${T('Jogar de novo')}</span>` : open ? `<span class="epc-act new">${materialIcon('play_arrow')} ${T('Jogar')}</span>` : `<span class="epc-lock">${materialIcon('lock')} ${T('Termine o anterior')}</span>`}</span></span></a>`;
  }).join('');
  screen(`<div class="eps-screen"><div class="ps-bg blur">${bgImg('cafe')}</div><div class="title-shade"></div>
    <div class="eps-in"><div class="eps-top"><a class="back" href="#/">${materialIcon('arrow_back')} ${T('Menu')}</a><a class="chip-dest" href="#/destino" style="--c:${L.color}"><b>${L.badge}</b>${langName(lang)} · ${CITY[lang]} <span>${T('trocar')}</span></a></div>
      <span class="logo-k">${T('Temporada 1')}</span><h2 class="ps-h">${T('Primeira semana em')} ${CITY[lang]}</h2>
      <div class="epc-list">${cards}</div></div></div>`, 'on-menu');
}

/* ---------- personagens ---------- */
function viewCast() {
  G = null; const lang = S.lang || ORDER_L[0];
  screen(`<div class="eps-screen"><div class="ps-bg blur">${bgImg('store')}</div><div class="title-shade"></div>
    <div class="eps-in"><a class="back" href="#/">${materialIcon('arrow_back')} ${T('Menu')}</a><span class="logo-k">${T('Elenco')}</span><h2 class="ps-h">${T('Quem entra em cena')}</h2>
    <div class="cast">${Object.keys(ST.cast).map(k => `<div class="castc" style="--cc:${COLORS[k]}">${portraitHTML(k, 'cast-img')}<div><b>${esc(nameOf(k, lang))}</b><span class="role">${esc(tx(ST.cast[k].role))}</span><p>${esc(tx(ST.cast[k].bio))}</p></div></div>`).join('')}</div></div></div>`, 'on-menu');
}

/* ---------- jogo ---------- */
let G = null;
function viewEpisode(lang, id) {
  const idx = ST.episodes.findIndex(e => e.id === id), ep = ST.episodes[idx];
  if (!ep || !LANGS[lang]) return go('#/');
  if (!unlocked(lang, idx)) return go('#/eps');
  S.lang = lang; save();
  document.documentElement.style.setProperty('--c', LANGS[lang].color);
  const sc = SCENES[ep.bg];
  const steps = [];
  ep.beats.forEach((b, i) => { if (b.q && 'gcpl'.includes(b.t)) steps.push({ i, q: b.t === 'l' ? T('Entenda:') + ' ' + tx(b.q).replace(/\?$/, '') : tx(b.q) }); });
  G = { lang, ep, idx, sc, i: -1, steps, bag: (ep.bag || []).map(tx), scored: 0, firstOk: 0, tries: {}, used: [], focus: sc.focus || 50 };
  loadBundle(lang);
  const sprites = Object.entries(sc.sprites || {}).map(([spot, who]) => { const p = sc.spots[spot]; return `<div class="sprite" style="left:${p.x}%;--y:${p.y}%" data-who="${who}">${IMG.has(ST.cast[who].img) && !ART.chars.includes(who) ? `<img src="assets/${ST.cast[who].img}.webp" alt="">` : ART.portrait(who, 'neutral')}</div>`; }).join('');
  screen(`<div class="play">
    <div class="viewport" id="vp"><div class="stage" id="stage" style="--ar:${sc.ar}">${bgImg(ep.bg)}${sprites}<div id="spots"></div></div><div class="vignette"></div></div>
    <header class="hud">
      <button class="hbtn" data-act="pause" aria-label="${T('Pausar')}">${materialIcon('menu')}</button>
      <div class="quest" id="quest" data-act="quest"></div>
      <div class="hud-r">
        <button class="hbtn" data-act="cc" id="cc" title="${T('Legendas')}"></button>
        <button class="hbtn" data-act="diary" title="${T('Frases deste episódio')}" aria-label="${T('Frases deste episódio')}">${materialIcon('menu_book')}</button>
        <button class="hbtn bag" data-act="bag" title="${T('Mochila')}" aria-label="${T('Mochila')}">${materialIcon('backpack')}<span id="bagn">${G.bag.length}</span></button>
      </div></header>
    <div class="cue" id="cue"></div>
    <div class="dock" id="dock"></div>
    <div class="intro" id="intro"><span class="logo-k">${T('Episódio')} ${idx + 1} · ${esc(tx(ep.place))}</span><h2>${esc(tx(ep.title))}</h2><p>${materialIcon('track_changes')} ${esc(tx(ep.goal))}</p></div>
  </div>`, 'on-play');
  ccLabel(); quest(); layout();
  setTimeout(() => { const it = document.getElementById('intro'); it && it.classList.add('out'); next(); }, 1600);
}
/* câmera: a cena cobre a tela e desliza até quem fala */
function layout() {
  const vp = document.getElementById('vp'), st = document.getElementById('stage'); if (!vp || !st || !G) return;
  const W = vp.clientWidth, H = vp.clientHeight, ar = G.sc.ar;
  let w = Math.max(W, H * ar), h = w / ar;
  const x = clamp(W / 2 - G.focus / 100 * w, W - w, 0), y = clamp((H - h) * .45, H - h, 0);
  st.style.width = w + 'px'; st.style.height = h + 'px'; st.style.transform = `translate(${x}px,${y}px)`;
}
function focusOn(xPct) { if (!G) return; G.focus = xPct; layout(); }
window.addEventListener('resize', () => G && layout());
function spotOf(who) { const k = G.sc.who && G.sc.who[who]; return k ? G.sc.spots[k] : null; }
function quest() {
  const q = document.getElementById('quest'); if (!q || !G) return;
  const curIdx = G.steps.findIndex(s => s.i >= G.i);
  const done = G.steps.filter(s => s.i < G.i || (s.i === G.i && G.stepDone)).length;
  q.innerHTML = `<div class="q-head"><span class="q-k">${T('Missão')}</span><b>${esc(tx(G.ep.goal))}</b><span class="q-n">${done}/${G.steps.length}</span></div>
    <ol class="q-list">${G.steps.map((s, k) => { const isDone = s.i < G.i || (s.i === G.i && G.stepDone), isCur = !isDone && k === curIdx;
      return `<li class="${isDone ? 'done' : ''} ${isCur ? 'cur' : ''}"><i>${isDone ? materialIcon('check') : isCur ? materialIcon('chevron_right') : '·'}</i>${esc(s.q)}</li>`; }).join('')}</ol>`;
}
function cue(text, kind = '') { const c = document.getElementById('cue'); if (!c) return; if (!text) { c.className = 'cue'; c.innerHTML = ''; return; } c.className = 'cue show ' + kind; c.innerHTML = text; }
function showSpots(list) {
  const box = document.getElementById('spots'); if (!box) return;
  box.innerHTML = list.map(([id, p, onWho]) => `<button class="spot ${p.hot ? 'hot' : 'mark'}" data-spot="${id}" ${onWho ? `data-who="${onWho}"` : ''} style="left:${p.x}%;top:${p.y}%" aria-label="${esc(T(p.label))}">
    <span class="ring"></span><span class="pin">${materialIcon(p.icon || 'chat_bubble')}</span><span class="tag">${esc(T(p.label))}</span></button>`).join('');
}
function markSpeaker(who) {
  const p = spotOf(who); const box = document.getElementById('spots'); if (!box) return;
  if (!p) { box.innerHTML = ''; return; }
  const id = G.sc.who[who];
  showSpots([[id, { ...p, hot: false, icon: 'chat_bubble' }, who]]);
  focusOn(p.x);
}
const dock = () => document.getElementById('dock');
function next() {
  if (!G) return;
  stop(); clearInterval(G.typer); G.typer = null;
  document.querySelectorAll('.spot.hot').forEach(x => x.remove());
  G.i++; G.stepDone = false; G.sel = null; G.locked = false; G.advance = false;
  quest();
  const b = G.ep.beats[G.i];
  if (!b) return finish();
  G.beat = b;
  ({ n: bNarr, m: bMission, g: bGoto, s: bSay, l: bListen, c: bChoice, p: bPick })[b.t](b);
}
function stepComplete() { G.stepDone = true; quest(); }

/* narração */
function bNarr(b) {
  showSpots([]); cue('');
  dock().className = 'dock narr';
  dock().innerHTML = `<div class="dlg narr"><p>${esc(tx(b.pt))}</p><span class="cont">${T('Toque para continuar')} ${materialIcon('expand_more')}</span></div>`;
  G.advance = true;
}
function bMission(b) {
  sfx.quest(); cue('');
  dock().className = 'dock';
  dock().innerHTML = `<div class="dlg missionc"><span class="logo-k">${T('Nova missão')}</span><p>${esc(tx(b.pt))}</p><span class="cont">${T('Toque para continuar')} ${materialIcon('expand_more')}</span></div>`;
  G.advance = true;
}
/* clicar no cenário para ir até alguém ou algo */
function bGoto(b) {
  const p = G.sc.spots[b.spot];
  dock().className = 'dock hidden'; dock().innerHTML = '';
  cue(`<span class="cue-ic">${materialIcon('touch_app')}</span><span><b>${T('Clique no cenário:')}</b> ${esc(tx(b.q))}</span>`, 'act');
  if (!p) { G.advance = true; return; }
  focusOn(p.x);
  showSpots([[b.spot, { ...p, hot: true }]]);
}
function onSpot(id) {
  const b = G && G.beat; if (!b) return;
  if (b.t === 'g' && b.spot === id) { sfx.click(); stepComplete(); cue(''); return next(); }
  if (b.t === 'p' && b.spot === id && !G.closeup) { sfx.click(); return openCloseup(b); }
}
/* falas */
function speakerBox(who, line, { hidden = false, tools = true } = {}) {
  const lang = G.lang, cc = S.settings.cc, rom = romOf(line, lang), sub = subOf(line, lang);
  const showT = !hidden && cc !== 'none', showSub = !hidden && cc === 'both' && sub;
  return `<div class="face-w" style="--nc:${COLORS[who] || 'var(--c)'}">${portraitHTML(who, 'face')}<span class="nm">${esc(nameOf(who, lang))}${who === 'lia' ? ` <small>${T('(você)')}</small>` : ''}</span></div>
    <div class="say">
      <div class="tl ${showT ? '' : 'masked'}" lang="${LANGS[lang].tts}" id="tl" data-full="${esc(tgt(line, lang))}">${showT ? '' : '<span class="wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>'}</div>
      ${showT && rom ? `<div class="rm">${esc(rom)}</div>` : ''}
      ${showSub ? `<div class="tr"><span class="chip-pt">${CHIP}</span>${esc(sub)}</div>` : ''}
      ${tools ? `<div class="tools"><button class="tool" data-act="replay">${IC.sound}<span>${T('Ouvir')}</span></button><button class="tool" data-act="slow">${materialIcon('slow_motion_video')}<span>${T('Devagar')}</span></button>${!hidden && cc !== 'both' && sub ? `<button class="tool" data-act="reveal">${CHIP}<span>${T('Tradução')}</span></button>` : ''}</div>` : ''}
    </div>`;
}
function typeIn() {
  const el = document.getElementById('tl'); if (!el || el.classList.contains('masked')) return;
  const chars = [...el.dataset.full]; let n = 0; clearInterval(G.typer);
  G.typer = setInterval(() => { n++; el.textContent = chars.slice(0, n).join(''); if (n >= chars.length) { clearInterval(G.typer); G.typer = null; } }, 24);
}
function finishTyping() { const el = document.getElementById('tl'); if (G && G.typer && el) { clearInterval(G.typer); G.typer = null; el.textContent = el.dataset.full; return true; } return false; }
function bSay(b) {
  markSpeaker(b.who); cue('');
  G.cur = { who: b.who, line: b.line };
  G.used.push({ who: b.who, line: b.line });
  dock().className = 'dock';
  dock().innerHTML = `<div class="dlg">${speakerBox(b.who, b.line)}<span class="cont">${T('Toque para continuar')} ${materialIcon('expand_more')}</span></div>`;
  typeIn(); say(b.line, { who: b.who });
  G.advance = true;
}
function bListen(b) {
  markSpeaker(b.who); G.closeup = false;
  G.cur = { who: b.who, line: b.line };
  G.used.push({ who: b.who, line: b.line });
  G.opts = shuffle(b.opts.map((t, i) => ({ t, ok: i === b.ok })));
  cue(`<span class="cue-ic">${materialIcon('headphones')}</span><span><b>${T('Desafio de escuta:')}</b> ${T('ouça (sem legenda) e responda. Pode repetir quantas vezes quiser.')}</span>`);
  dock().className = 'dock';
  dock().innerHTML = `<div class="dlg">${speakerBox(b.who, b.line, { hidden: true })}</div>
    <div class="choices"><div class="ch-q"><span class="ch-k">${T('Pergunta')}</span>${esc(tx(b.q))}</div>
      ${G.opts.map((o, i) => `<button class="opt" data-oi="${i}"><span class="k">${i + 1}</span><span class="ot">${esc(tx(o.t))}</span></button>`).join('')}
      <div class="ch-foot"><span class="hint">${T('Escolha uma resposta e confirme.')}</span><button class="confirm" data-act="confirm" disabled>${T('Responder')} ${materialIcon('check')}</button></div></div>`;
  setTimeout(() => say(b.line, { who: b.who }), 350);
}
function bChoice(b) {
  const lang = G.lang;
  G.opts = shuffle(b.opts.map(o => ({ ...o })));
  const last = G.used.length ? G.used[G.used.length - 1] : null;
  const talker = (last && last.who !== 'lia' && last.who) || (G.ep.beats.slice(G.i).find(x => x.who) || {}).who;
  if (talker) markSpeaker(talker); else showSpots([]);
  cue(`<span class="cue-ic">${materialIcon('chat_bubble')}</span><span><b>${T('Sua vez:')}</b> ${esc(tx(b.q))}</span>`, 'act');
  dock().className = 'dock';
  dock().innerHTML = `${last && last.who !== 'lia' ? `<div class="dlg mini-dlg">${speakerBox(last.who, last.line, { tools: false })}<button class="tool sm" data-act="replay-last" aria-label="${T('Ouvir')}">${IC.sound}</button></div>` : ''}
    <div class="choices"><div class="ch-q"><span class="ch-k">${T('O que a Lia diz?')}</span>${esc(tx(b.q))}</div><div id="think"></div>
      ${G.opts.map((o, i) => `<button class="opt say-opt" data-oi="${i}"><span class="k">${i + 1}</span><span class="ot"><span lang="${LANGS[lang].tts}">${esc(tgt(o.line, lang))}</span>${romOf(o.line, lang) ? `<small>${esc(romOf(o.line, lang))}</small>` : ''}<em class="ox"></em></span><span class="pl">${IC.sound}</span></button>`).join('')}
      <div class="ch-foot"><span class="hint">${T('Clique numa fala para ouvir. Depois confirme.')}</span><button class="confirm" data-act="confirm" disabled>${T('Dizer isso')} ${materialIcon('check')}</button></div></div>`;
  const tl = document.getElementById('tl'); if (tl && !tl.classList.contains('masked')) tl.textContent = tl.dataset.full;
}
function selectOpt(i) {
  if (G.locked) return;
  const b = G.beat, o = G.opts[i]; if (!o) return;
  const btn = dock().querySelector(`.opt[data-oi="${i}"]`); if (!btn || btn.disabled) return;
  G.sel = i;
  dock().querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === btn));
  dock().querySelector('.confirm').disabled = false;
  if (b.t === 'c') say(o.line, { who: 'lia', el: btn }); else sfx.click();
}
function confirmOpt() {
  if (G.locked || G.sel == null) return;
  const b = G.beat, i = G.sel, o = G.opts[i], btn = dock().querySelector(`.opt[data-oi="${i}"]`);
  score(o.ok);
  if (b.t === 'l') {
    if (o.ok) {
      G.locked = true; sfx.ok(); btn.classList.add('right'); dock().querySelectorAll('.opt').forEach(x => x.disabled = true);
      dock().querySelector('.dlg').innerHTML = speakerBox(b.who, b.line);
      const tl = document.getElementById('tl'); tl.classList.remove('masked'); tl.textContent = tl.dataset.full;
      dock().querySelector('.ch-foot').innerHTML = `<span class="good">${T(pick(['Ouvido afiado!', 'Isso mesmo!', 'Entendeu tudo!']))}</span><button class="confirm" data-act="next">${T('Continuar')} ${materialIcon('chevron_right')}</button>`;
      stepComplete(); say(b.line, { who: b.who });
    } else {
      sfx.bad(); btn.classList.remove('sel'); btn.classList.add('wrong', 'shake'); btn.disabled = true; G.sel = null; dock().querySelector('.confirm').disabled = true;
      dock().querySelector('.hint').textContent = T('Não foi isso. Ouça de novo, mais devagar.');
      setTimeout(() => say(b.line, { who: b.who, slow: true }), 450);
    }
    return;
  }
  // escolha de fala
  const lang = G.lang;
  { const sx = subOf(o.line, lang); btn.querySelector('.ox').textContent = sx ? `= ${sx}` : ''; }
  if (o.ok) {
    G.locked = true; sfx.ok(); btn.classList.add('right'); dock().querySelectorAll('.opt').forEach(x => x.disabled = true);
    G.used.push({ who: 'lia', line: o.line }); stepComplete();
    const sp = G.last; reactSpot('happy');
    setTimeout(() => {
      dock().innerHTML = `<div class="dlg you">${speakerBox('lia', o.line)}<span class="cont">${T('Toque para continuar')} ${materialIcon('expand_more')}</span></div>`;
      typeIn(); G.advance = true;
    }, 500);
    say(o.line, { who: 'lia' });
  } else {
    sfx.bad(); btn.classList.remove('sel'); btn.classList.add('wrong', 'shake'); btn.disabled = true; G.sel = null; dock().querySelector('.confirm').disabled = true;
    reactSpot('confused');
    document.getElementById('think').innerHTML = `<div class="think">${portraitHTML('lia', 'tface')}<div><b>${T('Lia pensa…')}</b><p>${esc(tx(o.why))} ${T('Vou tentar outra.')}</p></div></div>`;
  }
}
function reactSpot(kind) {
  const s = document.querySelector('.spot[data-who]'); if (!s) return;
  const r = document.createElement('span'); r.className = 'react ' + kind; r.textContent = kind === 'happy' ? '♪' : '?';
  s.appendChild(r); setTimeout(() => r.remove(), 1400);
}
/* objeto: clicar no cenário e escolher no close-up */
function bPick(b) {
  const p = G.sc.spots[b.spot];
  dock().className = 'dock hidden'; dock().innerHTML = '';
  cue(`<span class="cue-ic">${materialIcon('touch_app')}</span><span><b>${T('Clique no cenário:')}</b> ${esc(p ? T(p.label) : '')}. ${esc(tx(b.q))}</span>`, 'act');
  if (!p) return openCloseup(b);
  focusOn(p.x); showSpots([[b.spot, { ...p, hot: true }]]);
}
function openCloseup(b) {
  const lang = G.lang, p = G.sc.spots[b.spot] || { x: 50, y: 50, label: '' };
  G.closeup = true; G.items = shuffle(b.items.map(it => ({ ...it }))); G.sel = null; G.peek = false;
  showSpots([]);
  cue(`<span class="cue-ic">${materialIcon('search')}</span><span><b>${esc(tx(b.q))}</b> ${T('Clique num item para ouvir o nome. Depois pegue.')}</span>`, 'act');
  const zoom = G.sc.img ? `background-image:url(${G.sc.img});background-position:${p.x}% ${p.y}%` : '';
  dock().className = 'dock';
  dock().innerHTML = `<div class="closeup" style="${zoom}"><div class="cu-head"><span class="logo-k">${esc(T(p.label))}</span><button class="tool sm" data-act="peek">${materialIcon('lightbulb')}<span>${T('Mostrar figuras')}</span></button></div>
    <div class="shelf">${G.items.map((it, i) => `<button class="item" data-ii="${i}"><span class="em">${it.e}</span><span class="lbl" lang="${LANGS[lang].tts}">${esc(tgt(it.line, lang))}</span>${romOf(it.line, lang) ? `<small>${esc(romOf(it.line, lang))}</small>` : ''}<span class="ipl">${IC.sound}</span></button>`).join('')}</div>
    <div class="ch-foot"><span class="hint" id="cuhint">${T('As etiquetas estão no idioma local.')}</span><button class="confirm" data-act="take" disabled>${T('Pegar')} ${materialIcon('front_hand')}</button></div></div>`;
}
function selectItem(i) {
  if (G.locked) return;
  const it = G.items[i], btn = dock().querySelector(`.item[data-ii="${i}"]`); if (!btn || btn.disabled) return;
  G.sel = i; dock().querySelectorAll('.item').forEach(x => x.classList.toggle('sel', x === btn));
  dock().querySelector('[data-act="take"]').disabled = false;
  say(it.line, { who: 'lia', el: btn });
}
function takeItem() {
  if (G.locked || G.sel == null) return;
  const i = G.sel, it = G.items[i], btn = dock().querySelector(`.item[data-ii="${i}"]`), lang = G.lang;
  score(it.ok && !G.peek); btn.classList.add('shown');
  if (it.ok) {
    G.locked = true; sfx.item(); btn.classList.add('right'); dock().querySelectorAll('.item').forEach(x => { x.classList.add('shown'); x.disabled = true; });
    G.used.push({ who: 'lia', line: it.line, e: it.e }); stepComplete();
    const label = `${it.e} ${tgt(it.line, lang)}`;
    G.bag.push(label); document.getElementById('bagn').textContent = G.bag.length;
    const bag = document.querySelector('.hbtn.bag'); bag.classList.remove('pop'); void bag.offsetWidth; bag.classList.add('pop');
    toast(`${materialIcon('backpack')} ${T('Você pegou:')} <b>${esc(tgt(it.line, lang))}</b> (${esc(meanOf(it.line))})`, 'item');
    dock().querySelector('.ch-foot').innerHTML = `<span class="good">${T('Achou!')} ${esc(tgt(it.line, lang))} = ${esc(meanOf(it.line))}</span><button class="confirm" data-act="next">${T('Continuar')} ${materialIcon('chevron_right')}</button>`;
    G.closeup = false;
  } else {
    sfx.bad(); btn.classList.remove('sel'); btn.classList.add('wrong', 'shake'); btn.disabled = true; G.sel = null; dock().querySelector('[data-act="take"]').disabled = true;
    document.getElementById('cuhint').innerHTML = `${T('Esse é')} <b>${esc(meanOf(it.line))}</b> ${it.e}. ${T('Procure outro.')}`;
  }
}
function score(ok) { const k = G.i; if (G.tries[k] !== undefined) return; G.tries[k] = ok; G.scored++; if (ok) G.firstOk++; }

/* fim do episódio */
function finish() {
  stop(); sfx.win(); showSpots([]); cue('');
  const pct = G.scored ? Math.round(G.firstOk / G.scored * 100) : 100, stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
  const prev = epDone(G.lang, G.ep.id);
  (S.eps[G.lang] = S.eps[G.lang] || {})[G.ep.id] = { stars: Math.max(stars, prev ? prev.stars : 0), score: Math.max(pct, prev ? prev.score : 0), at: Date.now() };
  save();
  const xp = 15 + Math.round(pct / 10) * 2, A = award(xp), nx = ST.episodes[G.idx + 1];
  const phrases = G.used.length;
  dock().className = 'dock end';
  dock().innerHTML = `<div class="endc"><div class="stampc">${T('Episódio concluído')}</div><h2>${esc(tx(G.ep.title))}</h2>
    <div class="r-stars">${materialIcon('star').repeat(stars)}<i>${materialIcon('star').repeat(3 - stars)}</i></div>
    <div class="r-chips"><span>${materialIcon('track_changes')} ${pct}% ${T('de primeira')}</span><span>${materialIcon('star')} +${xp} XP</span><span>${materialIcon('translate')} ${phrases} ${T('frases')}</span><span>${materialIcon('local_fire_department')} ${A.streak} ${A.streak === 1 ? T('dia') : T('dias')}</span></div>
    <div class="r-actions">${nx ? `<a class="confirm big" href="#/e/${G.lang}/${nx.id}">${T('Próximo episódio:')} ${esc(tx(nx.title))} ${materialIcon('chevron_right')}</a>` : `<a class="confirm big" href="#/eps">${T('Fim da temporada')} ${materialIcon('celebration')}</a>`}
      <div class="r-row"><button class="ghost" data-act="diary">${materialIcon('menu_book')} ${T('Rever frases')}</button><a class="ghost" href="#/e/${G.lang}/${G.ep.id}?${Date.now()}">${materialIcon('replay')} ${T('Jogar de novo')}</a><a class="ghost" href="#/eps">${T('Episódios')}</a></div></div></div>`;
}

/* ---------- painéis ---------- */
function sheet(title, body, cls = '') {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-label="${esc(title)}"><div class="sh-h"><h2>${title}</h2><button class="hbtn" data-close aria-label="${T('Fechar')}">${materialIcon('close')}</button></div>${body}</div>`;
  document.body.appendChild(bg);
  const close = () => { bg.remove(); };
  bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-close]')) close(); });
  return { bg, close };
}
function openDiary() {
  const rows = G.used.filter((u, i, a) => a.findIndex(x => x.line === u.line) === i);
  const lang = G.lang;
  const sh = sheet(T('Frases deste episódio'), rows.length ? `<div class="diary">${rows.map((r, i) => `<button class="drow" data-di="${i}"><span class="dw" style="--nc:${COLORS[r.who]}">${r.e || esc(nameOf(r.who, lang))}</span><span class="dt"><b lang="${LANGS[lang].tts}">${esc(tgt(r.line, lang))}</b>${romOf(r.line, lang) ? `<small>${esc(romOf(r.line, lang))}</small>` : ''}${subOf(r.line, lang) ? `<span>${esc(r.e ? meanOf(r.line) : subOf(r.line, lang))}</span>` : ''}</span><span class="dp">${IC.sound}</span></button>`).join('')}</div>` : `<p class="muted">${T('As frases aparecem aqui conforme a história avança.')}</p>`);
  sh.bg.querySelectorAll('.drow').forEach(b => b.onclick = () => { const r = rows[+b.dataset.di]; say(r.line, { who: r.who, el: b }); });
}
function openBag() {
  sheet(T('Mochila da Lia'), `<div class="bag-grid">${G.bag.map(x => `<div class="bag-it">${esc(x)}</div>`).join('')}</div><p class="muted small">${T('Os itens que você pega nas cenas ficam aqui, com o nome no idioma local.')}</p>`);
}
function openPause() {
  const sh = sheet(T('Pausa'), `<div class="pause">
    <button class="mi" data-p="resume"><span class="mi-ic">${materialIcon('play_arrow')}</span><span><b>${T('Continuar')}</b></span></button>
    <button class="mi" data-p="settings"><span class="mi-ic">${materialIcon('settings')}</span><span><b>${T('Ajustes')}</b><small>${T('Legendas, velocidade, sons')}</small></span></button>
    <button class="mi" data-p="restart"><span class="mi-ic">${materialIcon('replay')}</span><span><b>${T('Recomeçar episódio')}</b></span></button>
    <button class="mi" data-p="eps"><span class="mi-ic">${materialIcon('movie')}</span><span><b>${T('Episódios')}</b></span></button>
    <button class="mi" data-p="menu"><span class="mi-ic">${materialIcon('home')}</span><span><b>${T('Menu principal')}</b></span></button></div>`);
  sh.bg.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const a = b.dataset.p; sh.close();
    if (a === 'settings') openSettings(); else if (a === 'restart') { location.hash = `#/e/${G.lang}/${G.ep.id}?${Date.now()}`; } else if (a === 'eps') go('#/eps'); else if (a === 'menu') go('#/');
  });
}
const CCS = { both: ['closed_caption', T('Idioma + tradução') + ' (' + NATIVE.label(NAT) + ')'], target: ['translate', T('Só o idioma (tradução num toque)')], none: ['headphones', T('Sem texto: só o áudio')] };
function ccLabel() { const b = document.getElementById('cc'); if (b) { b.innerHTML = materialIcon(CCS[S.settings.cc][0]); b.title = T('Legendas:') + ' ' + CCS[S.settings.cc][1]; b.setAttribute('aria-label', b.title); } }
function openSettings() {
  const s = S.settings;
  const sh = sheet(T('Ajustes'), `
    <div class="row col"><span>${T('Legendas')} · ${T('Eu falo')} ${NATIVE.select()}</span><div class="seg">${Object.entries(CCS).map(([k, [ic, t]]) => `<button data-cc="${k}" class="${s.cc === k ? 'on' : ''}"><b>${materialIcon(ic)}</b>${t}</button>`).join('')}</div>
      <small class="muted">${T('Comece com tradução. Quando ficar fácil, desligue: é o treino de “anime sem legenda”.')}</small></div>
    <div class="row"><span>${T('Velocidade da fala')}<br><small class="muted" id="rv">${s.rate.toFixed(2)}×</small></span><input type="range" id="rate" min="0.6" max="1.3" step="0.05" value="${s.rate}"></div>
    <div class="row"><span>${T('Romanização')}<br><small class="muted">${T('Pinyin no mandarim, romaji no japonês')}</small></span><input type="checkbox" class="switch" id="rom" ${s.rom ? 'checked' : ''}></div>
    <div class="row"><span>${T('Efeitos sonoros')}</span><input type="checkbox" class="switch" id="sfx" ${s.sfx ? 'checked' : ''}></div>
    <button class="confirm block" data-close>${T('Pronto')}</button>`);
  sh.bg.querySelectorAll('[data-cc]').forEach(b => b.onclick = () => { s.cc = b.dataset.cc; save(); sh.bg.querySelectorAll('[data-cc]').forEach(x => x.classList.toggle('on', x === b)); ccLabel(); });
  sh.bg.querySelector('#rate').oninput = e => { s.rate = +e.target.value; sh.bg.querySelector('#rv').textContent = s.rate.toFixed(2) + '×'; save(); };
  sh.bg.querySelector('#rom').onchange = e => { s.rom = e.target.checked; save(); };
  sh.bg.querySelector('#sfx').onchange = e => { s.sfx = e.target.checked; save(); };
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const nb = t.closest('[data-native]'); if (nb) { sfx.click(); history.replaceState(null, '', '#/destino'); NATIVE.set(nb.dataset.native); return; }
  const lb = t.closest('[data-lang]'); if (lb) { S.lang = lb.dataset.lang; save(); sfx.click(); return go('#/eps'); }
  const sp = t.closest('.spot'); if (sp && G) { e.stopPropagation(); return onSpot(sp.dataset.spot); }
  const op = t.closest('.opt'); if (op && G) return selectOpt(+op.dataset.oi);
  const itb = t.closest('.item'); if (itb && G) return selectItem(+itb.dataset.ii);
  const a = t.closest('[data-act]'); const act = a && a.dataset.act;
  if (act === 'settings') { e.preventDefault(); return openSettings(); }
  if (act === 'locked') { e.preventDefault(); return toast(`${materialIcon('lock')} ${T('Termine o episódio anterior para liberar este.')}`); }
  if (!G) return;
  if (act === 'pause') return openPause();
  if (act === 'diary') return openDiary();
  if (act === 'bag') return openBag();
  if (act === 'quest') { a.classList.toggle('open'); return; }
  if (act === 'cc') { const ks = Object.keys(CCS); S.settings.cc = ks[(ks.indexOf(S.settings.cc) + 1) % 3]; save(); ccLabel(); toast(T('Legendas:') + ' ' + CCS[S.settings.cc][1]);
    if (G.beat && G.beat.t === 's' && G.advance) { dock().querySelector('.dlg').innerHTML = speakerBox(G.beat.who, G.beat.line) + `<span class="cont">${T('Toque para continuar')} ${materialIcon('expand_more')}</span>`; const tl = document.getElementById('tl'); if (tl && !tl.classList.contains('masked')) tl.textContent = tl.dataset.full; }
    return; }
  if (act === 'replay' || act === 'slow') { const d = a.closest('.dlg'); const you = d && d.classList.contains('you'); const src = you ? G.used[G.used.length - 1] : G.cur; return src && say(src.line, { who: src.who, slow: act === 'slow' }); }
  if (act === 'replay-last') { const l = [...G.used].reverse().find(u => u.who !== 'lia'); return l && say(l.line, { who: l.who }); }
  if (act === 'reveal') { const sub = subOf(G.cur.line, G.lang); a.outerHTML = `<span class="tr inline"><span class="chip-pt">${CHIP}</span>${esc(sub)}</span>`; return; }
  if (act === 'confirm') return confirmOpt();
  if (act === 'take') return takeItem();
  if (act === 'peek') { G.peek = true; dock().querySelectorAll('.item').forEach(x => x.classList.add('shown')); a.remove(); return; }
  if (act === 'next') return next();
  if (G.advance && t.closest('.play') && !t.closest('.hud,button,a,.sheet-bg')) { if (!finishTyping()) next(); }
});
document.addEventListener('keydown', e => {
  if (document.querySelector('.sheet-bg')) { if (e.key === 'Escape') document.querySelector('.sheet-bg').remove(); return; }
  if (!G) {
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) { const its = [...document.querySelectorAll('.mi,.stamp,.epc:not(.locked)')]; if (!its.length) return; e.preventDefault();
      const i = its.indexOf(document.activeElement); its[(i + (e.key === 'ArrowDown' ? 1 : its.length - 1)) % its.length].focus(); }
    return;
  }
  if (e.key === 'Escape') return openPause();
  const b = G.beat; if (!b) return;
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (G.advance) { if (!finishTyping()) next(); return; }
    const nx = dock().querySelector('[data-act="next"]'); if (nx) return next();
    if (b.t === 'p' && G.closeup) return takeItem();
    if (b.t === 'c' || b.t === 'l') return confirmOpt();
  } else if (/^[1-4]$/.test(e.key)) {
    const i = +e.key - 1;
    if ((b.t === 'c' || b.t === 'l') && G.opts && G.opts[i]) selectOpt(i);
    else if (b.t === 'p' && G.closeup && G.items[i]) selectItem(i);
  }
});

/* ---------- rotas ---------- */
const go = h => { location.hash = h; };
function route() {
  stop(); document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
  const parts = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
  if (!NATIVE.chosen() && parts[0] !== 'falo' && parts[0] !== 'e') return viewFalo();
  if (parts[0] === 'e') { if (parts[1] === NAT) return go('#/destino'); viewEpisode(parts[1], parts[2]); }
  else if (parts[0] === 'falo') viewFalo();
  else if (parts[0] === 'eps') viewEps();
  else if (parts[0] === 'destino') viewDestino();
  else if (parts[0] === 'elenco') viewCast();
  else viewTitle();
}
window.addEventListener('hashchange', route);
route();
})();
