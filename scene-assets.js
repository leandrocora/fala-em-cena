/* Artes pintadas pelo FazTudo. Cada cenário listado aqui troca a ilustração vetorial pela pintura. */
window.SCENE_ASSETS = {
  airport: { img: 'assets/airport.webp', ar: 16 / 9, sprites: null, focus: 60,
    spots: { npc: { x: 72, y: 42, label: 'Agente', icon: '💬' } }, who: { agente: 'npc' } },
  metro: { img: 'assets/metro.webp', ar: 16 / 9, sprites: null, focus: 62,
    spots: { npc: { x: 79, y: 40, label: 'Funcionário', icon: '💬' }, signs: { x: 44, y: 22, label: 'Placas', icon: '🔍' } }, who: { func: 'npc' } },
  office: { img: 'assets/office.webp', ar: 16 / 9, sprites: null, focus: 58,
    spots: { npc: { x: 62, y: 38, label: 'Celeste', icon: '💬' }, desk: { x: 57, y: 72, label: 'Mesa', icon: '🔍' } }, who: { celeste: 'npc' } },
  restaurant: { img: 'assets/restaurant.webp', ar: 16 / 9, sprites: null, focus: 60,
    spots: { npc: { x: 82, y: 32, label: 'Garçom', icon: '💬' }, kai: { x: 57, y: 46, label: 'Kai', icon: '💬' }, friend: { x: 34, y: 50, label: 'Celeste', icon: '💬' }, menu: { x: 50, y: 80, label: 'Cardápio', icon: '🔍' } },
    who: { garcom: 'npc', kai: 'kai', celeste: 'friend' } },
};
window.PORTRAITS = ['agente', 'funcionario', 'garcom'];
