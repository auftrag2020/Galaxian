'use strict';
const Save = (() => {
  const KEY = 'lantern-rumble', fresh = () => ({ coins: 60, mine: { tansy: { lv: 1, sp: 0, fit: 0, fits: [0] }, brask: { lv: 1, sp: 0, fit: 0, fits: [0] } }, pick: 'tansy', mode: 'run', maps: {}, tasks: [], won: 0, played: 0, tier: 1, music: 0.7, sound: 0.8, gfx: 'high', shake: true, auto: true, taught: false, used: [], best: 0 });
  let d = fresh(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.mine) d = Object.assign(d, s); } catch (e) { /* a broken save starts fresh */ }
  const put = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage is full or off */ } };
  function tasks() { let n = 0; while (d.tasks.length < 3 && n++ < 60) { const t = TASKS[Math.random() * TASKS.length | 0]; if (!d.tasks.some(q => q.id === t.id)) d.tasks.push({ id: t.id, at: 0, n: t.n }); } return d.tasks; }
  return { get d() { return d; }, put, tasks, sparks: () => Object.values(d.mine).reduce((a, m) => a + m.sp, 0), reset: () => { d = fresh(); put(); } };
})();
