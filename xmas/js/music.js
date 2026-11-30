// A full, upbeat "Jingle Bells" (James Lord Pierpont, 1857 — public domain), synthesized live with Web Audio.
// No audio file, nothing copyrighted: warm string pad that never stops, bell + lead melody, bass, light drums and sleigh bells,
// all through a compressor so it's properly loud on a phone.

const N = (name) => {               // 'E5' -> frequency
  const m = /^([A-G])(#?)(\d)$/.exec(name);
  const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
  return 440 * Math.pow(2, (semis + (+m[3] - 4) * 12 - 9) / 12);
};

// chorus melody in beats (4/4)
const A = [
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5],
  ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
  ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
];
const MELODY = [
  ...A, ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],
  ...A, ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4],
];
// one chord per bar (16 bars)
const CHORDS = 'C C C C F C D G C C C C F C G C'.split(' ');
const CHORD = { C: ['C3', 'G3', 'E4', 'G4'], F: ['F2', 'C3', 'A3', 'C4'], G: ['G2', 'D3', 'B3', 'D4'], D: ['D3', 'A3', 'F#4', 'A4'] };
const BPM = 128;

export class MusicBox {
  constructor() { this.on = false; this.ctx = null; this.timer = null; }

  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain(); this.master.gain.value = 0.0001;
      const len = ctx.sampleRate * 1.8, ir = ctx.createBuffer(2, len, ctx.sampleRate);   // small-room reverb
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const verb = ctx.createConvolver(); verb.buffer = ir;
      const wet = ctx.createGain(); wet.gain.value = 0.22;
      this.bus = ctx.createGain();
      this.bus.connect(this.master); this.bus.connect(verb); verb.connect(wet); wet.connect(this.master);
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.25;
      const makeup = ctx.createGain(); makeup.gain.value = 1.9;
      this.master.connect(comp); comp.connect(makeup); makeup.connect(ctx.destination);
      const nlen = ctx.sampleRate * 0.25; this.noise = ctx.createBuffer(1, nlen, ctx.sampleRate);   // for the sleigh bells
      const nd = this.noise.getChannelData(0); for (let i = 0; i < nlen; i++) nd[i] = Math.random() * 2 - 1;
    }
    this.ctx.resume?.();
    this.on = true;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0.9, now, 0.4);
    if (!this.timer) { this.t = now + 0.15; this.i = 0; this.beat = 0; this.timer = setInterval(() => this._schedule(), 100); this._schedule(); }
    return true;
  }

  stop() {
    if (!this.ctx) return;
    this.on = false;
    this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
    clearInterval(this.timer); this.timer = null;
  }

  toggle() { return this.on ? (this.stop(), false) : this.start(); }
  suspend() { this.ctx?.suspend?.(); }
  resume() { if (this.on) this.ctx?.resume?.(); }

  _schedule() {
    const ctx = this.ctx, spb = 60 / BPM;
    while (this.t < ctx.currentTime + 0.5) {
      const [note, beats] = MELODY[this.i];
      // accompaniment for every beat this note covers (bass on 1 & 3, chord on 2 & 4, sleigh bells on the off-beats)
      for (let b = Math.ceil(this.beat - 1e-6); b < this.beat + beats - 1e-6; b++) {
        const at = this.t + (b - this.beat) * spb, bar = Math.floor(b / 4) % CHORDS.length, inBar = b % 4, ch = CHORD[CHORDS[bar]];
        if (inBar === 0) this._pad(ch, at, spb * 4);                    // warm chord bed that never stops
        if (inBar === 0 || inBar === 2) { this._bass(N(ch[inBar === 0 ? 0 : 1]), at); this._kick(at); }
        else { this._pluck(N(ch[2]), at, 0.06); this._pluck(N(ch[3]), at, 0.05); this._snare(at); }
        this._jingle(at, 0.05); this._jingle(at + spb * 0.5, inBar === 3 ? 0.09 : 0.06);
      }
      if (note) { this._bell(N(note), this.t, 0.17); this._lead(N(note), this.t, beats * spb); }
      this.t += beats * spb; this.beat += beats; this.i++;
      if (this.i >= MELODY.length) { this.i = 0; this.beat = 0; }
    }
  }

  _bell(f, t, vol) {                                            // music-box tine
    const ctx = this.ctx, g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    g.connect(this.bus);
    [[1, 1], [2.01, 0.3], [3.98, 0.12], [5.4, 0.05]].forEach(([m, a]) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * m; og.gain.value = a;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + 1.5);
    });
  }

  _pad(ch, t, dur) {                                            // soft strings: detuned saws through a low-pass filter
    const ctx = this.ctx, lp = ctx.createBiquadFilter(), g = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 1400; lp.Q.value = 0.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.25);
    g.gain.setValueAtTime(0.05, t + dur - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
    lp.connect(g); g.connect(this.bus);
    ch.slice(1).forEach((n) => [-7, 0, 7].forEach((cents) => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = N(n); o.detune.value = cents;
      o.connect(lp); o.start(t); o.stop(t + dur + 0.4);
    }));
  }

  _lead(f, t, dur) {                                            // a soft lead that doubles the melody so it carries
    const ctx = this.ctx, lp = ctx.createBiquadFilter(), g = ctx.createGain(), o = ctx.createOscillator(), vib = ctx.createOscillator(), vg = ctx.createGain();
    o.type = 'square'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 2200;
    vib.frequency.value = 5.5; vg.gain.value = f * 0.004; vib.connect(vg); vg.connect(o.frequency);
    const end = t + Math.max(0.12, dur * 0.92);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
    g.gain.setValueAtTime(0.04, end - 0.03); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.08);
    o.connect(lp); lp.connect(g); g.connect(this.bus); o.start(t); vib.start(t); o.stop(end + 0.1); vib.stop(end + 0.1);
  }

  _kick(t) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.25);
  }

  _snare(t) {
    const ctx = this.ctx, src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noise; bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    src.connect(bp); bp.connect(g); g.connect(this.bus); src.start(t); src.stop(t + 0.18);
  }

  _pluck(f, t, vol) {                                           // short chord notes
    const ctx = this.ctx, g = ctx.createGain(), o = ctx.createOscillator();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.4);
  }

  _bass(f, t) {                                                 // bouncy bass
    const ctx = this.ctx, g = ctx.createGain(), o = ctx.createOscillator();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.5);
  }

  _jingle(t, vol) {                                             // sleigh bells: a bright little burst of filtered noise
    const ctx = this.ctx, src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noise; bp.type = 'bandpass'; bp.frequency.value = 7500; bp.Q.value = 1.2;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    src.connect(bp); bp.connect(g); g.connect(this.bus); src.start(t); src.stop(t + 0.2);
  }
}
