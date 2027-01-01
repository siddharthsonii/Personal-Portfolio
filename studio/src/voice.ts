import { intro, recording } from './content';

/** What the face should do right now. `line` is -1 when nobody is talking. */
export type Talk = { line: number; open: number; wide: number };
type Mode = 'recording' | 'browser' | 'silent';
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* Mouth shapes by letter: how far it opens, and how wide it is. */
const shapes: Record<string, [number, number]> = { a: [0.95, 0.6], e: [0.55, 0.9], i: [0.5, 0.95], o: [0.8, 0.12], u: [0.42, 0], y: [0.4, 0.8], w: [0.3, 0], m: [0, 0.5], b: [0, 0.5], p: [0, 0.5], f: [0.12, 0.6], v: [0.14, 0.6], l: [0.42, 0.6], r: [0.34, 0.3], h: [0.5, 0.55], k: [0.36, 0.6], g: [0.36, 0.6], t: [0.24, 0.7], d: [0.26, 0.7], n: [0.24, 0.65], s: [0.14, 0.85], c: [0.3, 0.7], j: [0.3, 0.4] };
const pause: Record<string, number> = { ',': 0.28, ':': 0.3, '.': 0.3 };

/** Indian English first, then a British or American man where the browser has one. */
function pick(all: SpeechSynthesisVoice[]) {
  const en = all.filter((v) => /^en/i.test(v.lang)), by = (r: RegExp) => en.find((v) => r.test(v.name));
  return by(/rishi|prabhat|ravi|kunal|hemant/i) ?? en.find((v) => /^en[-_]IN/i.test(v.lang) && !/heera|neerja|veena|sangeeta|isha/i.test(v.name)) ?? by(/daniel|uk english male|ryan|guy|aaron|arthur|alex/i) ?? en[0];
}

export class Voice {
  onLine: (line: number, mode: Mode) => void = () => {}; private run = 0; private audio?: HTMLAudioElement; private ctx?: AudioContext; private an?: AnalyserNode; private wave?: Uint8Array<ArrayBuffer>; private bins?: Uint8Array<ArrayBuffer>;
  private now = -1; private mode: Mode = 'silent'; private from = 0; private at = 0; private speed = 14; private hold = false;
  get talking() { return this.now >= 0; }
  constructor() { if ('speechSynthesis' in window) speechSynthesis.getVoices(); addEventListener('pagehide', () => this.stop()); }

  /** Must be called from a tap or a key, or browsers keep quiet. */
  start() {
    this.stop(); const id = ++this.run; this.now = 0;
    if (recording) void this.play(id).catch(() => this.speak(id)); else this.speak(id);
  }
  stop() { this.run++; this.audio?.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); if (this.now >= 0) { this.now = -1; this.onLine(-1, this.mode); } }
  private line(i: number, mode: Mode) { this.now = i; this.mode = mode; this.from = 0; this.at = performance.now(); this.hold = false; this.onLine(i, mode); }

  private async play(id: number) {
    if (!this.audio) {
      this.audio = new Audio(new URL(recording!.src, document.baseURI).href); this.ctx = new AudioContext(); this.an = this.ctx.createAnalyser(); this.an.fftSize = 1024; this.an.smoothingTimeConstant = 0.35;
      this.ctx.createMediaElementSource(this.audio).connect(this.an).connect(this.ctx.destination); this.wave = new Uint8Array(this.an.fftSize); this.bins = new Uint8Array(this.an.frequencyBinCount);
    }
    const a = this.audio; void this.ctx!.resume(); a.currentTime = 0; await a.play(); if (id !== this.run) return a.pause();
    const total = intro.reduce((n, l) => n + l.text.length, 0); let sum = 0; const starts = recording!.starts ?? intro.map((l) => { const s = (sum / total) * a.duration; sum += l.text.length; return s; });
    for (let last = -1; id === this.run && !a.ended; await wait(60)) { const i = Math.max(0, starts.findLastIndex((s) => a.currentTime >= s)); if (i !== last) this.line((last = i), 'recording'); }
    if (id === this.run) this.stop();
  }
  private speak(id: number) {
    if (!('speechSynthesis' in window)) return void this.read(id, 0);
    const voice = pick(speechSynthesis.getVoices()); let heard = false, done = false; const give = (i: number) => { if (id === this.run && !done) { done = true; speechSynthesis.cancel(); void this.read(id, i); } };
    intro.forEach(({ text }, i) => {
      const u = new SpeechSynthesisUtterance(text.replaceAll('’', "'")); if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-IN'; u.rate = 1; u.pitch = 1;
      u.onstart = () => { if (id !== this.run || done) return; heard = true; this.line(i, 'browser'); };
      u.onboundary = (e) => { if (id !== this.run || done) return; const t = performance.now(), took = (t - this.at) / 1000; if (e.charIndex > this.from && took > 0.08) this.speed = Math.min(24, Math.max(8, this.speed * 0.6 + ((e.charIndex - this.from) / took) * 0.4)); this.from = e.charIndex; this.at = t; };
      u.onend = () => { if (id !== this.run || done) return; this.hold = true; if (i === intro.length - 1) this.stop(); };
      u.onerror = () => give(i); speechSynthesis.speak(u);
    });
    setTimeout(() => { if (!heard) give(0); }, 1800);
  }
  /** No voice on this device: the lines still appear, at reading speed. */
  private async read(id: number, first: number) { this.speed = 14; for (let i = first; i < intro.length; i++) { if (id !== this.run) return; this.line(i, 'silent'); await wait((intro[i].text.length / 14) * 1000 + 700); } if (id === this.run) this.stop(); }

  face(): Talk {
    if (this.now < 0) return { line: -1, open: 0, wide: 0.5 };
    if (this.mode === 'recording' && this.an) {
      this.an.getByteTimeDomainData(this.wave!); this.an.getByteFrequencyData(this.bins!); let s = 0; for (const v of this.wave!) s += ((v - 128) / 128) ** 2; const loud = Math.sqrt(s / this.wave!.length), hz = this.ctx!.sampleRate / this.an.fftSize; let low = 1, high = 1;
      this.bins!.forEach((v, i) => { const f = i * hz; if (f > 200 && f < 900) low += v; else if (f > 1500 && f < 3800) high += v; }); return { line: this.now, open: Math.min(1, Math.max(0, loud - 0.012) * 6.5), wide: Math.min(1, Math.max(0, (high / low) * 0.9)) };
    }
    if (this.hold) return { line: this.now, open: 0, wide: 0.5 };
    const text = intro[this.now].text.toLowerCase(); let left = (performance.now() - this.at) / 1000, i = this.from; while (i < text.length && left > 0) { left -= 1 / this.speed + (pause[text[i]] ?? 0) * 0.7; if (left > 0) i++; }
    const [open, wide] = shapes[text[i]] ?? [0, 0.5]; return { line: this.now, open: open * 0.85, wide };
  }
}
