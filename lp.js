/* Landing page: "eu falo", "quero aprender" e versão em inglês para quem não fala português. */
(() => {
  const NAT = NATIVE.get(), UI = NATIVE.ui(), LANGS = window.LANGS;
  const ORDER = window.LANG_ORDER.filter(k => k !== NAT);
  const CITY = UI === 'pt' ? { en: 'San Francisco', zh: 'Shenzhen', es: 'Cidade do México', de: 'Berlim', ja: 'Tóquio', fr: 'Paris', pt: 'Rio de Janeiro' }
    : { en: 'San Francisco', zh: 'Shenzhen', es: 'Mexico City', de: 'Berlin', ja: 'Tokyo', fr: 'Paris', pt: 'Rio de Janeiro' };
  const name = k => UI === 'pt' ? LANGS[k].name : LANGS[k].nameEn;
  const EN = {
    n1: 'How it works', n2: 'Characters', n3: 'Languages', speak: 'I speak', speak2: 'I speak', learn: 'I want to learn', play: 'Play',
    kick: 'A game to learn languages', h1: 'Learn languages by <i>living</i> the story.',
    lead: "You are Lia, just arrived in a new country. To get through immigration, buy water or survive your first meeting, you have to speak. Click the scene, pick the line, hear every word.",
    gallery: 'Art gallery', cta: 'Play episode 1', lessons: 'Quick lessons', lessons2: 'Quick lessons (Portuguese interface)', free: 'Free, in the browser. Works on phones and computers.',
    mcue: '<b>Your turn:</b> greet the shopkeeper. It\'s still morning.', msub: '<span>EN</span>Welcome to the store!',
    wk: 'Why a game', wh: 'Great in the app, stuck in real life?',
    w1: 'Plenty of people learned English through games: you had to understand the dialogue to move on, so you did. Fala em Cena uses the same idea as adventure games and <i>visual novels</i>: every scene is a real situation, and every choice is a real sentence, with audio.',
    w2: "Instead of memorizing lists, you solve problems: find the water in the fridge with labels in the local language, order a coffee to go, understand the subway attendant without subtitles.",
    hk: 'How it works', hh: 'Four mechanics, one story',
    c1h: 'Click the scene', c1p: 'Talk to people, open the fridge, look at the menu. The game always shows what to do next, with the mission list in the corner.',
    c2h: 'Pick the line', c2p: "Every click on an option plays its audio. Listen to all of them, pick one and confirm. Wrong? Lia thinks out loud, in your language, and explains what you said.",
    c3h: 'Train your ear', c3p: 'In listening challenges the line comes without subtitles. Replay it, slow it down. When it gets easy, turn translation off for good.',
    c4h: 'Keep what you learn', c4p: "Items go to the backpack with their local name, and phrases go to the episode's diary, with audio.",
    pk: 'Characters', ph: 'Who takes the stage',
    l1: 'you play as her', l2: 'Brazilian designer who just arrived. She moved abroad to work at a product studio and has to manage in the local language from minute one.',
    k1: 'café and corner store', k2: "Lia's neighbor. Works the counter, knows the whole neighborhood and has endless patience with learners.",
    e1: 'team lead', e2: 'Hired Lia and agreed to speak to her only in the local language. Demanding, but always smiling.',
    sk: 'Season 1', sh: 'First week',
    ep01t: 'Arrival', ep01d: 'Get through immigration', ep02t: 'The corner store', ep02d: 'Buy a bottle of water', ep03t: 'The café', ep03d: 'Order a coffee to go',
    ep04t: 'The subway', ep04d: 'Find the right line', ep05t: 'First day', ep05d: 'Survive the daily', ep06t: 'Lunch with the team', ep06d: 'Order and make small talk',
    lk: 'Destinations', lh: 'The same story in many languages',
    ll: "Choose where Lia moves. Voices, prices and names change with the country. The language you already speak doesn't show up here.",
    fh: 'Lia just landed.<br><i>What will she say?</i>', fc: 'Start the story',
    f1: 'Fala em Cena · prototype', f2: 'Synthetic macOS voices. DM Sans and Instrument Serif fonts (OFL license).',
  };
  if (UI === 'en') {
    document.documentElement.lang = 'en';
    document.title = 'Fala em Cena · Learn languages by living the story';
    document.querySelectorAll('[data-i]').forEach(el => { const v = EN[el.dataset.i]; if (v) el.innerHTML = v; });
  }
  document.querySelectorAll('.nat-slot').forEach(el => el.innerHTML = NATIVE.select('lp-sel'));
  window.addEventListener('nativechange', () => location.reload());
  // quero aprender
  const learn = document.getElementById('learn'), go = document.getElementById('go');
  learn.innerHTML = ORDER.map(k => `<option value="${k}">${name(k)} · ${CITY[k]}</option>`).join('');
  const upd = () => { go.href = `jogo.html#/e/${learn.value}/e1`; };
  learn.onchange = upd; upd();
  go.addEventListener('click', () => NATIVE.set(NAT)); // confirma a língua escolhida para o jogo não perguntar de novo
  // destinos
  document.getElementById('stamps').innerHTML = ORDER.map(k => `<a href="jogo.html#/e/${k}/e1" style="--c:${LANGS[k].color}"><b>${LANGS[k].badge}</b>${name(k)}<small>${CITY[k]}</small></a>`).join('');
  document.getElementById('stamps').addEventListener('click', () => NATIVE.set(NAT));
  const lk = document.querySelector('[data-i="lk"]'); if (lk) lk.textContent = `${ORDER.length} ${UI === 'pt' ? 'destinos' : 'destinations'}`;
})();
