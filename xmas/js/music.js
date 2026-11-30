// Background music: a real band recording of "Jingle Bells".
// "Jingle Bells" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0
// https://creativecommons.org/licenses/by/4.0/  — the credit is shown on the page (#musicCredit).

export class MusicBox {
  constructor(src = 'audio/jingle-bells.mp3') {
    this.on = false;
    this.el = new Audio(src);
    this.el.loop = true;
    this.el.preload = 'auto';
    this.el.setAttribute('playsinline', '');
  }

  start() {                       // must be called from a tap (browsers block sound before the first tap)
    this.on = true;
    this.el.volume = 1;
    const p = this.el.play();
    if (p && p.catch) p.catch(() => { this.on = false; this.onchange?.(); });
    return true;
  }

  stop() { this.on = false; this.el.pause(); }
  toggle() { return this.on ? (this.stop(), false) : this.start(); }
  suspend() { if (this.on) this.el.pause(); }
  resume() { if (this.on) this.el.play().catch(() => {}); }
}
