// A small music box that plays "Silent Night" (Franz Gruber, 1818 — public domain), synthesized live with Web Audio.
// No audio file, nothing copyrighted: just the melody + soft chords, with a little reverb so it sounds like a music box in a room.

const N = (name) => {               // 'G5' -> frequency
  const m = /^([A-G])(#?)(\d)$/.exec(name);
  const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
  return 440 * Math.pow(2, (semis + (+m[3] - 4) * 12 - 9) / 12);
};

// melody in beats (3/4 time), one octave up so it rings like a music box
const MELODY = [
  ['G5', 1.5], ['A5', 0.5], ['G5', 1], ['E5', 3],
  ['G5', 1.5], ['A5', 0.5], ['G5', 1], ['E5', 3],
  ['D6', 2], ['D6', 1], ['B5', 3],
  ['C6', 2], ['C6', 1], ['G5', 3],
  ['A5', 2], ['A5', 1], ['C6', 1.5], ['B5', 0.5], ['A5', 1],
  ['G5', 1.5], ['A5', 0.5], ['G5', 1], ['E5', 3],
  ['A5', 2], ['A5', 1], ['C6', 1.5], ['B5', 0.5], ['A5', 1],
  ['G5', 1.5], ['A5', 0.5], ['G5', 1], ['E5', 3],
  ['D6', 2], ['D6', 1], ['F6', 1.5], ['D6', 0.5], ['B5', 1],
  ['C6', 3], ['E6', 3],
  ['C6', 1], ['G5', 1], ['E5', 1], ['G5', 1.5], ['F5', 0.5], ['D5', 1],
  ['C5', 3], [null, 3],
];
// one chord per bar (24 bars)
const CHORDS = 'C C C C G G C C F F C C F F C C G G C C C G C C'.split(' ');
const CHORD_NOTES = { C: ['C3', 'G3', 'E4'], G: ['G2', 'D3', 'B3'], F: ['F2', 'C3', 'A3'] };

export class MusicBox {
  constructor() { this.on = false; this.ctx = null; this.timer = null; }

  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain(); this.master.gain.value = 0.0001;
      // reverb: a short noise impulse that fades out
      const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const verb = ctx.createConvolver(); verb.buffer = ir;
      const wet = ctx.createGain(); wet.gain.value = 0.32;
      this.bus = ctx.createGain();
      this.bus.connect(this.master); this.bus.connect(verb); verb.connect(wet); wet.connect(this.master);
      this.master.connect(ctx.destination);
    }
    this.ctx.resume?.();
    this.on = true;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0.55, now, 0.6);
    if (!this.timer) { this.t = now + 0.15; this.i = 0; this.beat = 0; this.timer = setInterval(() => this._schedule(), 120); this._schedule(); }
    return true;
  }

  stop() {
    if (!this.ctx) return;
    this.on = false;
    const now = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(0.0001, now, 0.25);
    clearInterval(this.timer); this.timer = null;
  }

  toggle() { return this.on ? (this.stop(), false) : this.start(); }

  suspend() { this.ctx?.suspend?.(); }
  resume() { if (this.on) this.ctx?.resume?.(); }

  _schedule() {
    const ctx = this.ctx, spb = 60 / 84;                       // flowing but still tender
    while (this.t < ctx.currentTime + 0.6) {
      const [note, beats] = MELODY[this.i];
      if (this.beat % 3 === 0) {                                 // a soft chord at the start of each bar
        const bar = Math.floor(this.beat / 3) % CHORDS.length;
        CHORD_NOTES[CHORDS[bar]].forEach((n, k) => this._pad(N(n), this.t + k * 0.09, 0.05));
      }
      if (note) this._bell(N(note), this.t, 0.16);
      this.t += beats * spb; this.beat += beats; this.i++;
      if (this.i >= MELODY.length) { this.i = 0; this.beat = 0; this.t += spb * 1.5; }
    }
  }

  _bell(f, t, vol) {                                            // music-box tine: sine + a few bright partials, quick decay
    const ctx = this.ctx, g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    g.connect(this.bus);
    [[1, 1], [2.01, 0.28], [3.98, 0.12], [5.4, 0.05]].forEach(([m, a]) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * m; og.gain.value = a;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + 2.5);
    });
  }

  _pad(f, t, vol) {                                             // soft low notes under the melody
    const ctx = this.ctx, g = ctx.createGain(), o = ctx.createOscillator();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 3.3);
  }
}
