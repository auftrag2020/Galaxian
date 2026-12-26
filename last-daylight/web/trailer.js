'use strict';
// ---- The trailer ----
// A film of 33 seconds, opened from the title screen. It was rendered from the game itself with better light, and it
// has its own song. There are two versions: 4K at 120 pictures a second for phones that can play it, and a smaller one
// for all the others. If the big one stutters, the small one takes over at the same second.
const FILMS = { big: ['trailer/trailer-4k120.webm', 'Quality: 4K'], small: ['trailer/trailer-1080p60.webm', 'Quality: 1080p'] };
// The 4K film as an MP4 file. The phone's browser downloads it, so that the app needs no rights for that.
const FILM_FILE = 'https://github.com/auftrag2020/Galaxian/raw/main/last-daylight/download/LastDaylight-Trailer-4K-120fps.mp4';
const Trailer = {
  on: false, kind: '', chosen: false,
  // Asks the phone if it can show the big film without stuttering.
  async best() {
    try { const r = await navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: 'video/webm; codecs="vp09.00.52.08"', width: 3840, height: 2160, bitrate: 14e6, framerate: 120 } }); return r.supported && r.smooth ? 'big' : 'small'; } catch (e) { return 'small'; }
  },
  async open() {
    if (this.on) return; this.on = true; this.chosen = false; Snd.sleep(true); const o = this.o = el('div'); o.id = 'trailer'; const v = this.v = el('video'); v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.muted = !Opt.sound && !Opt.music;
    this.q = btn('', () => { this.chosen = true; this.use(this.kind === 'big' ? 'small' : 'big'); }, 'quality'); this.wait = el('p', '', 'Loading'); const get = el('a', 'get', 'Download 4K, 120 fps'); get.href = FILM_FILE; get.target = '_blank'; get.rel = 'noopener'; o.append(v, this.wait, get, this.q, btn('Close', () => this.close(), 'shut'));
    v.onplaying = () => { this.wait.hidden = true; }; v.onwaiting = () => { this.wait.hidden = false; }; v.onended = () => this.close(); v.onerror = () => { if (this.kind === 'big') this.use('small'); else { this.close(); UI.toast('This phone cannot play the trailer.'); } };
    o.onclick = e => { if (e.target.closest('button, a')) return; o.classList.toggle('bare'); }; document.body.append(o); const k = await this.best(); if (this.o !== o) return; this.use(k); this.eye = setInterval(() => this.look(), 500); setTimeout(() => o.classList.add('bare'), 3500);
  },
  use(k) { const v = this.v, at = v.currentTime || 0; this.kind = k; this.q.textContent = FILMS[k][1]; this.wait.hidden = false; v.src = FILMS[k][0]; if (at) v.currentTime = at; this.play(); this.seen = null; },
  play() { const go = this.v.play(); if (go) go.catch(() => { /* stopped by closing or changing the film */ }); },
  // Counts the pictures that the phone had to leave out.
  look() {
    if (!this.on || this.kind !== 'big' || this.chosen || this.v.paused || !this.v.getVideoPlaybackQuality) return; const n = this.v.getVideoPlaybackQuality(), was = this.seen; if (!was) { this.seen = { t: n.totalVideoFrames, d: n.droppedVideoFrames, at: this.v.currentTime, bad: 0, now: performance.now() }; return; }
    const now = performance.now(), all = n.totalVideoFrames - was.t, lost = n.droppedVideoFrames - was.d, slow = this.v.currentTime - was.at < (now - was.now) / 1000 * 0.7, bad = slow || (all > 0 && lost / all > 0.6) ? was.bad + 1 : 0; this.seen = { t: n.totalVideoFrames, d: n.droppedVideoFrames, at: this.v.currentTime, bad, now }; if (bad > 2) this.use('small');
  },
  // The app went to the background, or came back.
  sleep(b) { if (b) this.v.pause(); else this.play(); },
  close() { if (!this.on) return; this.on = false; clearInterval(this.eye); const v = this.v; v.onerror = v.onended = null; v.pause(); v.removeAttribute('src'); v.load(); this.o.remove(); this.o = this.v = null; Snd.sleep(false); },
};
