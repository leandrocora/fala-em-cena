/* Fala em Cena — a língua que a pessoa já fala. Compartilhado entre landing page, jogo e aulas. */
(() => {
  const KEY = 'fec-native';
  const LIST = [['pt', 'Português'], ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['ja', '日本語'], ['zh', '中文']];
  const codes = LIST.map(x => x[0]);
  function detect() {
    const langs = navigator.languages || [navigator.language || 'pt'];
    for (const l of langs) { const c = String(l).slice(0, 2).toLowerCase(); if (codes.includes(c)) return c; }
    return 'en';
  }
  function get() { try { const v = localStorage.getItem(KEY); if (codes.includes(v)) return v; } catch {} return null; }
  window.NATIVE = {
    list: LIST,
    get: () => get() || detect(),
    chosen: () => !!get(),
    set(code) { if (!codes.includes(code)) return; try { localStorage.setItem(KEY, code); } catch {} window.dispatchEvent(new CustomEvent('nativechange', { detail: code })); },
    ui: () => (get() || detect()) === 'pt' ? 'pt' : 'en', // interface em português ou inglês
    label: code => (LIST.find(x => x[0] === code) || [])[1] || code,
    // <select> pronto para usar; muda a língua ao escolher
    select(cls = '') {
      const cur = get() || detect();
      return `<select class="native-sel ${cls}" aria-label="${cur === 'pt' ? 'Língua que você fala' : 'Language you speak'}" onchange="NATIVE.set(this.value)">${LIST.map(([c, n]) => `<option value="${c}" ${c === cur ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
    },
  };
})();
