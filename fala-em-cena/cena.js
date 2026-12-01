/* Fala em Cena: página inicial e experiência narrativa. */
window.createSceneViews = function ({ app, languages, order, state, save, escape, play, stopAudio, loadAudio, curriculum }) {
  const asset = name => `assets/cena/${name}.webp`;
  const brand = 'Fala em Cena';
  const mark = `<span class="scene-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 6.5h14v9H11l-4 3v-3H5z" stroke-linejoin="round"/><path d="M8 10h8m-8 2.5h5" stroke-linecap="round"/></svg></span>`;
  const wordmark = `<a class="scene-wordmark" href="#/">${mark}${brand}</a>`;
  const speaker = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 9h4l4-4v14l-4-4H4zM16 9a5 5 0 0 1 0 6m3-8a8 8 0 0 1 0 10" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const arrow = '<span aria-hidden="true">↗</span>';
  const cast = {
    lia: { name: 'Lia', intro: 'Designer recém-chegada. É ela quem você ajuda a encontrar as palavras certas.' },
    kai: { name: 'Kai', intro: 'Divide o tempo entre o mercadinho e o café da esquina. Conhece todo mundo no bairro.' },
    celeste: { name: 'Celeste', intro: 'Organiza o encontro da cidade e conecta Lia às pessoas que podem ajudá-la.' },
  };

  const nav = `<header class="scene-shell scene-nav">${wordmark}<a class="scene-nav-link" href="#/idiomas">Aulas por idioma ${arrow}</a></header>`;
  const frame = content => { app.innerHTML = `<div class="scene-page">${nav}<main class="scene-shell">${content}</main></div>`; };
  const home = () => {
    const lang = order.includes(state().scene?.lang) ? state().scene.lang : null;
    const saved = lang ? state().scene[lang] : null;
    const start = saved?.last && !saved.done[saved.last] ? `#/historia/${lang}/${saved.last}` : lang ? `#/historia/${lang}` : '#/historia';
    const names = order.map(id => `<a href="#/historia/${id}">${escape(languages[id].name)}</a>`).join('');
    app.innerHTML = `<div class="scene-page">${nav}
      <main class="scene-shell">
        <section class="scene-cover">
          <div>
            <p class="scene-overline">Idiomas em situações reais</p>
            <h1>Aprenda idiomas.<em>Entre na história.</em></h1>
            <p class="scene-lead">O que você diria no café, na rua ou numa reunião? Acompanhe os personagens, escute as conversas e escolha suas falas para seguir em frente.</p>
            <div class="scene-actions"><a class="scene-action" href="${start}">${saved ? 'Continuar minha história' : 'Começar a história'} <span aria-hidden="true">→</span></a><a class="scene-link" href="#/idiomas">Ver aulas por tema</a></div>
          </div>
          <figure class="scene-art">
            <img src="${asset('cafe')}" alt="Lia e Celeste conversam com Kai em um café, enquanto um bonde passa ao fundo" width="1400" height="933" fetchpriority="high">
            <figcaption><strong>Uma cidade, muitas conversas</strong></figcaption>
          </figure>
        </section>
        <nav class="scene-band" aria-label="Idiomas disponíveis"><p>Escolha seu idioma</p>${names}</nav>
        <section class="scene-section"><h2>Quem entra em cena</h2><p>A cidade é nova para Lia. Algumas conversas com Kai e Celeste bastam para ela começar a se orientar por lá.</p>
          <div class="scene-cast">${Object.entries(cast).map(([id, person]) => `<article class="scene-person"><img src="${asset(id)}" alt="" width="76" height="76" loading="lazy"><div><h3>${person.name}</h3><p>${person.intro}</p></div></article>`).join('')}</div>
        </section>
      </main>
      <footer class="scene-footer"><div class="scene-shell">${wordmark}<a class="scene-link" href="#/historia">Escolher uma história <span aria-hidden="true">→</span></a></div></footer>
    </div>`;
  };

  const market = window.SCENE_MARKET;
  const guestCues = { 'a1-0': [0], 'a1-5': [undefined, 1], 'a2-0': [9], 'b1-0': [undefined, 4], 'b1-1': [0], 'b1-4': [0], 'b2-2': [undefined, 1], 'c1-2': [0] };
  const marketLesson = curriculum.find(level => level.id === 'a1').lessons[3];
  const chapters = [{ id: 'mercado', level: 'a1', index: 3, title: 'No mercadinho', castId: 'kai', intro: 'Lia acabou de chegar à cidade. Antes de encontrar Celeste, ela precisa comprar uma garrafa de água.' }];
  const groups = window.SCENE_STORY.map(([level, title, intro, episodes]) => ({
    title, intro, chapters: episodes.map(([title, castId, intro, ...lines], index) => {
      const chapter = {
        id: `${level}-${index}`, level, index, title, castId, intro,
        beats: [lines.slice(0, 4), lines.slice(4)].map(beat => beat.length === 4 ? beat : ['', ...beat]),
      };
      chapters.push(chapter);
      return chapter;
    }),
  }));
  const dir = lang => `#/historia/${lang}`;
  const path = (lang, id) => `${dir(lang)}/${id}`;
  const active = lang => state().scene?.[lang];
  const record = lang => {
    const current = state();
    current.scene ||= {};
    current.scene.lang = lang;
    current.scene[lang] ||= { done: {}, steps: {} };
    return current.scene[lang];
  };
  const nextChapter = id => chapters[chapters.findIndex(chapter => chapter.id === id) + 1];
  const code = lang => languages[lang].tts;
  const lexical = (entry, lang) => lang === 'pt' ? entry.en : entry.pt;
  const plain = (entry, lang) => `<span lang="${code(lang)}">${escape(entry[lang])}</span>`;
  const pronunciation = (entry, lang) => languages[lang].rom && state().settings.rom ? `<small class="scene-roman">${escape(entry[languages[lang].rom])}</small>` : '';
  const audioKey = (chapter, index) => `${chapter.level}-${chapter.index}-${index}`;
  const audioButton = (kind, id, label = 'Ouvir') => `<button type="button" class="scene-audio" data-${kind}="${id}">${speaker}${label}</button>`;

  function directory(requested) {
    const hinted = requested || state().scene?.lang;
    const lang = order.includes(hinted) ? hinted : 'fr';
    const session = active(lang);
    const latest = session?.last;
    const resume = chapters.find(chapter => !session?.done[chapter.id] && chapter.id === latest) || chapters.find(chapter => !session?.done[chapter.id]);
    const link = chapter => `<li><a href="${path(lang, chapter.id)}"${resume?.id === chapter.id ? ' aria-current="true"' : ''}><span class="scene-number" aria-hidden="true">${session?.done[chapter.id] ? '✓' : String(chapters.indexOf(chapter) + 1).padStart(2, '0')}</span><span><b>${escape(chapter.title)}</b><small>${chapter.id === 'mercado' ? 'Encontre a água e fale com Kai' : escape(curriculum.find(level => level.id === chapter.level).lessons[chapter.index].title)}</small></span></a></li>`;
    frame(`<section class="scene-directory"><p class="scene-overline">Modo história</p>
      <h1>Uma cidade, muitas conversas</h1><p class="scene-lead">Acompanhe Lia da chegada ao bairro até a apresentação do seu projeto. Escolha o idioma para começar.</p>
      <div class="scene-language-form"><label for="scene-language">Idioma da história</label><select id="scene-language">${order.map(id => `<option value="${id}" ${id === lang ? 'selected' : ''}>${escape(languages[id].name)}</option>`).join('')}</select>
      ${resume ? `<a class="scene-action" href="${path(lang, resume.id)}">${session?.last ? 'Continuar a história' : 'Jogar a primeira cena'} →</a>` : '<span>Você completou todas as cenas.</span>'}</div>
      <section class="scene-group"><h2>Antes do primeiro encontro</h2><ul class="scene-chapters">${link(chapters[0])}</ul></section>
      ${groups.map(group => `<section class="scene-group"><h2>${escape(group.title)}</h2><p>${escape(group.intro)}</p><ul class="scene-chapters">${group.chapters.map(link).join('')}</ul></section>`).join('')}
      </section>`);
    app.querySelector('#scene-language').onchange = e => { location.hash = dir(e.target.value); };
  }

  let customAudio = null;
  function stop() {
    if (!customAudio) return;
    customAudio.pause();
    customAudio = null;
    app.querySelectorAll('.scene-audio.playing').forEach(button => button.classList.remove('playing'));
  }
  function marketAudio(lang, id, button) {
    stop();
    stopAudio();
    const sound = new Audio(`assets/cena/${lang}-${id}.m4a`);
    customAudio = sound;
    sound.playbackRate = state().settings.rate;
    button.classList.add('playing');
    const finish = () => {
      if (customAudio === sound) customAudio = null;
      button.classList.remove('playing');
    };
    sound.onended = finish;
    sound.play().catch(() => { finish(); button.textContent = 'Tentar ouvir novamente'; });
  }
  function connectAudio(lang, chapter) {
    app.querySelectorAll('[data-scene-audio]').forEach(button => {
      button.onclick = () => { stop(); play(lang, audioKey(chapter, button.dataset.sceneAudio), { el: button, slow: button.hasAttribute('data-slow') }); };
    });
    app.querySelectorAll('[data-market-audio]').forEach(button => {
      button.onclick = () => marketAudio(lang, button.dataset.marketAudio, button);
    });
  }
  const setting = (chapter, text) => {
    const person = cast[chapter.castId];
    return `<aside class="scene-side"><img src="${asset(chapter.castId)}" alt="" width="96" height="96"><h2>${person.name}</h2><p>${escape(text)}</p></aside>`;
  };
  const translation = (entry, lang) => `<details class="scene-tip"><summary>Ver significado</summary><p>${plain(entry, lang)} ${pronunciation(entry, lang)}<br>${escape(lexical(entry, lang))}</p></details>`;
  const beatCounter = (actual, total) => `<div class="scene-beat"><span>Parte ${actual} de ${total}</span><progress value="${actual}" max="${total}" aria-label="Progresso da cena"></progress></div>`;
  const voiceLine = (id, lang, label = 'Ouvir Kai') => `<div class="scene-cue"><strong>Kai</strong>${audioButton('market-audio', id, label)}</div>${translation(market[id], lang)}`;
  const lessonNotes = (chapter, lesson, lang) => `<details class="scene-panel scene-notes"><summary>Caderno da cena</summary><p>${escape(lesson.notes[lang] || '')}</p><ul>${lesson.items.map((entry, i) => `<li><div>${plain(entry, lang)}${pronunciation(entry, lang)}<small>${escape(lexical(entry, lang))}</small></div>${audioButton('scene-audio', i)}</li>`).join('')}</ul><a class="scene-link" href="#/l/${lang}/${chapter.level}/${chapter.index}">Abrir a prática completa desta aula →</a></details>`;
  const marketArt = () => `<figure class="scene-market-art"><img src="${asset('mercado')}" width="1250" height="833" alt="Lia entra no mercadinho. À esquerda há bebidas e maçãs. Kai está no caixa à direita."></figure>`;

  function complete(lang, chapter, saved, ending) {
    saved.done[chapter.id] = true;
    delete saved.steps[chapter.id];
    save();
    const next = nextChapter(chapter.id);
    return `<section class="scene-panel scene-completed"><p class="scene-overline">Cena concluída</p><h2 tabindex="-1" data-scene-focus>${chapter.id === 'mercado' ? 'Água comprada!' : 'Até a próxima cena'}</h2><p>${escape(ending)}</p>${chapter.id === 'mercado' ? voiceLine('goodbye', lang) : ''}
      <div class="scene-actions">${next ? `<a class="scene-action" href="${path(lang, next.id)}">Próxima cena →</a>` : `<a class="scene-action" href="${dir(lang)}">Voltar ao livro</a>`}<a class="scene-link" href="#/c/${lang}">Aulas de ${escape(languages[lang].name)}</a></div></section>`;
  }
  function marketShelf(lang, redraw, advance) {
    const items = ['apple', 'water', 'tea'];
    const reframe = item => {
      app.querySelectorAll('[data-scene-object]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sceneObject === item)));
      const detail = app.querySelector('[data-object-detail]');
      detail.innerHTML = `<p>${plain(market[item], lang)} ${pronunciation(market[item], lang)}</p><div class="scene-actions">${audioButton('market-audio', item)}<button class="scene-action" type="button" data-take-object>Levar ao balcão</button></div>${translation(market[item], lang)}`;
      detail.querySelector('[data-market-audio]').onclick = e => marketAudio(lang, item, e.currentTarget);
      detail.querySelector('[data-take-object]').onclick = () => {
        if (item === 'water') advance(1);
        else {
          const response = detail.querySelector('details');
          response.open = true;
          detail.querySelector('[data-take-object]').insertAdjacentHTML('afterend', '<p role="status" class="scene-object-error">Esse item ainda não é a água que Lia procura. Examine outro.</p>');
          detail.querySelector('[data-take-object]').disabled = true;
        }
      };
    };
    redraw(`<section class="scene-panel">${beatCounter(1, 3)}<h2 tabindex="-1" data-scene-focus>O que há na prateleira?</h2><p class="scene-exercise">Examine os produtos e leve a água ao balcão.</p>
      <div class="scene-objects">${items.map(item => `<button type="button" data-scene-object="${item}" class="scene-object" aria-pressed="false"><img src="${asset(item)}" width="230" height="166" alt="">${plain(market[item], lang)}</button>`).join('')}</div><div class="scene-object-detail" data-object-detail></div></section>`);
    app.querySelectorAll('[data-scene-object]').forEach(button => { button.onclick = () => reframe(button.dataset.sceneObject); });
  }
  function choices(lang, lesson, answer, indexes, seed) {
    const start = seed % indexes.length;
    const ordered = indexes.slice(start).concat(indexes.slice(0, start));
    const seen = new Set();
    const options = ordered.filter(i => {
      const text = lesson.items[i][lang];
      if (seen.has(text) || (i !== answer && text === lesson.items[answer][lang])) return false;
      seen.add(text);
      return true;
    });
    return `<div class="scene-choices" data-answer="${answer}" aria-label="Escolha sua fala">${options.map(i => `<button type="button" class="scene-choice" data-scene-choice="${i}">${plain(lesson.items[i], lang)}</button>`).join('')}</div>
      <details class="scene-tip"><summary>Preciso de uma dica</summary><p>${lang === 'pt' ? 'Em inglês' : 'A ideia é dizer'}: ${escape(lexical(lesson.items[answer], lang))}</p></details>
      <div class="scene-feedback" role="status" data-feedback></div>`;
  }
  function connectChoices(lang, result, advance) {
    const list = app.querySelector('[data-answer]');
    const buttons = Array.from(list.querySelectorAll('button'));
    const feedback = app.querySelector('[data-feedback]');
    buttons.forEach(button => {
      button.onclick = () => {
        const i = Number(button.dataset.sceneChoice);
        if (i !== Number(list.dataset.answer)) {
          button.classList.add('is-wrong');
          button.disabled = true;
          feedback.textContent = 'Essa fala leva a outra conversa. Tente outra opção.';
          buttons.find(option => !option.disabled)?.focus();
          return;
        }
        buttons.forEach(option => { option.disabled = true; });
        button.classList.add('is-right');
        feedback.innerHTML = `<strong>Essa fala funciona.</strong><p>${escape(result)}</p><div class="scene-actions">${audioButton('scene-audio', i, 'Ouvir minha fala')}<button type="button" data-scene-next class="scene-action">${advance.label} →</button></div>`;
        connectAudio(lang, advance.chapter);
        feedback.querySelector('[data-scene-next]').onclick = advance.run;
        feedback.querySelector('[data-scene-next]').focus({ preventScroll: true });
      };
    });
  }
  function episode(lang, id) {
    const chapter = chapters.find(item => item.id === id);
    if (!order.includes(lang) || !chapter) return directory(lang);
    const saved = record(lang);
    const inMarket = id === 'mercado';
    const lesson = inMarket ? marketLesson : curriculum.find(level => level.id === chapter.level).lessons[chapter.index];
    const total = inMarket ? 3 : chapter.beats.length;
    saved.last = id;
    save();
    loadAudio(lang, chapter.level);
    let step = saved.steps[id] || 0;
    const redraw = (panel, line, focus = false) => {
      frame(`<article class="scene-episode"><header class="scene-episode-header"><a class="scene-link" href="${dir(lang)}">← Voltar ao livro</a>
        <p class="scene-overline">${escape(languages[lang].name)} · Cena ${chapters.indexOf(chapter) + 1} de ${chapters.length}</p><h1>${escape(chapter.title)}</h1><p>${escape(chapter.intro)}</p></header>
        ${inMarket ? marketArt() : chapter.id === 'a1-0' || chapter.id === 'a1-3' || chapter.id === 'c1-5' ? `<figure class="scene-market-art"><img src="${asset('cafe')}" width="1400" height="933" alt="Lia, Kai e Celeste no café do bairro"></figure>` : ''}
        <div class="scene-stage">${setting(chapter, line)}${panel}</div>${lessonNotes(chapter, lesson, lang)}</article>`);
      connectAudio(lang, chapter);
      if (focus) app.querySelector('[data-scene-focus]')?.focus({ preventScroll: true });
    };
    const advance = next => {
      stop();
      stopAudio();
      step = next;
      saved.steps[id] = step;
      save();
      render(true);
    };
    const render = (focus = false) => {
      if (step >= total) {
        const end = inMarket ? 'Lia sai com a garrafa e segue para o café, onde marcou o encontro com Celeste.' : chapter.beats.at(-1)[3];
        redraw(complete(lang, chapter, saved, end), 'A conversa terminou.', focus);
        return;
      }
      if (inMarket && step === 0) {
        marketShelf(lang, panel => redraw(panel, 'Kai espera no caixa, enquanto você olha a prateleira.', focus), advance);
        return;
      }
      const marketBeats = [null, ['Kai espera seu pedido.', 'Peça uma garrafa de água.', 1, 'Kai separa uma garrafa e pergunta como você quer pagar.'], ['Kai aponta para a máquina.', 'Pergunte se pode pagar com cartão.', 4, 'Kai aproxima a máquina e entrega a garrafa.']];
      const [line, prompt, answer, result] = inMarket ? marketBeats[step] : chapter.beats[step];
      const cue = guestCues[chapter.id]?.[step];
      const voice = inMarket ? voiceLine(step === 1 ? 'welcome' : 'payment', lang) : cue === undefined ? '' : `<div class="scene-cue"><strong>${cast[chapter.castId].name}</strong>${audioButton('scene-audio', cue, 'Ouvir')}</div>${translation(lesson.items[cue], lang)}`;
      const indexes = inMarket ? (step === 1 ? [0, 1, 2] : [2, 3, 4]) : [answer, (answer + 3) % lesson.items.length, (answer + 6) % lesson.items.length];
      redraw(`<section class="scene-panel">${beatCounter(step + 1, total)}<h2 tabindex="-1" data-scene-focus>${inMarket ? 'No caixa' : 'É a sua vez'}</h2>${voice}
        <p class="scene-exercise">${escape(prompt)}</p>${choices(lang, lesson, answer, indexes, chapters.indexOf(chapter) + step)}</section>`, line || 'A conversa segue. Lia tem mais uma coisa a dizer.', focus);
      connectChoices(lang, result, { chapter, label: step + 1 === total ? 'Concluir cena' : 'Continuar conversa', run: () => advance(step + 1) });
    };
    render();
  }

  return { home, directory, episode, stop };
};
