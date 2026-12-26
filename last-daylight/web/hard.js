'use strict';
// ---- Hardcore mode: one life, always on Extra Hard ----
// It is chosen when a run starts (S.hard). Falling anywhere in the story, the lands or the Long Night deletes the save
// file at once, so closing the app does not help. The Dream Machine and the fair are safe, and so are the story levels
// where nobody gets hurt and the pages of the book: the lullaby, Little Pip's creeping game and the garden next door.
const Hard = {
  gone: null, DEADLY: { moth: 'fighting the Narrator', tanks: 'fighting the Narrator', flip: 'fighting the Narrator', party: 'fighting the Gap' }, // the story levels that end a run
  // The pages of the book are only imagination, so they are safe. The same games in the middle of the Narrator's fight are not.
  level: M => PAGE_ORDER.includes(M.id) && !M.o.boss ? '' : Hard.DEADLY[M.id],
  // Called when the hero falls or runs out of hearts. True means the run is over and nobody gets back up.
  over(where) {
    if (!S.hard || Dream.on || !where) return false; if (this.gone === S) return true;
    const run = this.gone = S, file = Opt.file, info = { file, where, text: `${storyAt(S)}, level ${S.lvl}, ${S.coins.toLocaleString('en')} coins` };
    try { localStorage.removeItem(fileKey(file)); } catch (e) { /* storage blocked */ } S.started = false; saveNow();
    setTimeout(() => { if (S !== run) return; G.title(() => { UI.titleScreen(allFiles().some(Boolean)); this.end(info); }); }, 1900); return true;
  },
  end(info) {
    const p = UI.open('fair'); UI.head(p, 'Your run is over'); p.querySelector('.purse').remove(); const b = el('div', 'scroll booth hard'); b.append(SKULLS(), el('p', '', `You fell ${info.where}.`), el('p', '', `You got this far: <b>${info.text}</b>.`), el('p', '', 'Hardcore means one life, so this save file is gone. Your achievements stay.')); p.append(b);
    const a = el('div', 'acts2'); a.append(btn('Start again', () => { p.hidden = true; $('title').hidden = true; G.newGame(info.file, true, true); }, 'main'), btn('Title screen', () => UI.close())); p.append(a);
  },
  // The question before every new game.
  ask(file, back) {
    const p = UI.open('fair'); if (back) UI.prev = back; UI.head(p, 'New game'); p.querySelector('.purse').remove(); const b = el('div', 'scroll modes'), go = hard => { p.hidden = true; $('title').hidden = true; G.newGame(file, hard); };
    const row = (name, tag, text, hard) => { const j = el('div', 'job' + (hard ? ' hc' : '')); j.append(el('div', '', `<h2>${name} <span class="tag">${tag}</span></h2><p>${text}</p>`), btn('Start', () => go(hard), hard ? 'danger' : 'main')); b.append(j); };
    row('Normal run', 'Recommended', 'Pick any difficulty and change it whenever you like. If you fall, you get back up.'); row('Hardcore', 'Not recommended', 'You have one life. If you fall once, the whole run is deleted and you start from zero. The difficulty is locked on Extra Hard.', true); p.append(b);
  },
};
const SKULLS = () => el('div', 'skull', `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${SKULL}"/></svg>`);
