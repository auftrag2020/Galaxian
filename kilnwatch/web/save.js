'use strict';
const Save = (() => {
  const KEY = 'kilnwatch', fresh = () => ({ embers: 0, done: {}, best: {}, heroes: ['odla'], hero: 'odla', perks: {}, map: 'row', diff: 'mild', run: null, music: 0.7, sound: 0.8, gfx: 'high', auto: false, speed: 1, seen: {}, taught: false });
  let d = fresh(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.heroes) d = Object.assign(d, s); } catch (e) { /* a broken save starts fresh */ }
  const put = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage is full or off */ } };
  return { get d() { return d; }, put, reset: () => { d = fresh(); put(); }, open: m => MAPS.filter(q => (d.done[q.id] || []).length).length >= m.need };
})();
