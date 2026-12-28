/** Key clicks made in the browser, so there are no audio files. Off until the visitor turns them on. */
let ctx: AudioContext | null = null, noise: AudioBuffer, on = false;

export function setSound(next: boolean) {
  on = next;
  if (!on) return;
  if (!ctx) {
    ctx = new AudioContext(); noise = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  }
  void ctx.resume();
}
export function click(big = false) {
  if (!on || !ctx) return;
  const t = ctx.currentTime, tune = (big ? 0.7 : 1) * (0.92 + Math.random() * 0.16);
  const tap = ctx.createBufferSource(), band = ctx.createBiquadFilter(), tapGain = ctx.createGain();
  tap.buffer = noise; band.type = 'bandpass'; band.frequency.value = 2300 * tune; band.Q.value = 0.9; tapGain.gain.value = 0.3;
  tap.connect(band).connect(tapGain).connect(ctx.destination); tap.start(t);
  const thock = ctx.createOscillator(), low = ctx.createGain();
  thock.frequency.setValueAtTime(230 * tune, t); thock.frequency.exponentialRampToValueAtTime(95 * tune, t + 0.06);
  low.gain.setValueAtTime(0.2, t); low.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  thock.connect(low).connect(ctx.destination); thock.start(t); thock.stop(t + 0.1);
}
