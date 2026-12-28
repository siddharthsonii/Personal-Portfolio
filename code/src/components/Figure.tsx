import { useEffect, useRef } from 'react';
import { figure, print } from '../figure.frag';

/** What the figure is written in. Contact swaps it for the visitor's own words. */
let words = figure, dirty = true;
let typing = 0;
export const write = (text: string) => { typing = 1; words = text.trim() || figure; dirty = true; dispatchEvent(new Event('figure')); };

type Pose = { x: number; y: number; s: number; l: number };
type Lamp = [number, number, number];
const WARM: Lamp = [1, 0.36, 0.2], COOL: Lamp = [0.22, 0.42, 1];
/* The point between the eyes that the dive heads for, and how far in it goes. */
const EYE = [0, 0.055], DEEP = 90;
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const MONO = '"Martian Mono Variable", monospace';

/** One fixed canvas behind the page. Any element with data-form is a stop: at the middle of the screen, it decides the shape and the lamps. */
export function Figure() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true });
    if (!gl) { cv.remove(); return; }
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const build = (src: string) => {
      const p = gl.createProgram()!;
      for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, src]] as const) { const o = gl.createShader(k)!; gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('Figure shader failed', gl.getProgramInfoLog(p), gl.getAttachedShaders(p)?.map((s) => gl.getShaderInfoLog(s)).join()); return null; }
      const names = Array.from({ length: gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) }, (_, i) => gl.getActiveUniform(p, i)!.name);
      return { p, u: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) };
    };
    const one = build(figure), two = build(print);
    if (!one || !two) { cv.remove(); return; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = (unit: number, filter: number, wrap: number = gl.CLAMP_TO_EDGE) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t;
    };
    const scene = tex(0, gl.LINEAR); tex(1, gl.LINEAR); tex(2, gl.NEAREST, gl.REPEAT);
    const fb = gl.createFramebuffer();

    let detail = 2, slow = 0, dpr = 1, cw = 8, ch = 13, cols = 1, rows = 1, dive = 1, stops: { top: number; end: number; form: number; pose: Pose; lamps: [Lamp, Lamp] }[] = [];
    // The letters: every character in use, in three weights, plus a grid saying which goes where.
    const letters = () => {
      dirty = false;
      const text = [...words.replace(/\s+/g, ' ')], set = [' ', ...new Set(text.filter((c) => c !== ' '))].slice(0, 255), at = new Map(set.map((c, i) => [c, i]));
      const w = Math.ceil(cw * dpr), h = Math.ceil(ch * dpr), c = document.createElement('canvas'); c.width = w * 32; c.height = h * 24;
      const g = c.getContext('2d')!; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      [300, 500, 800].forEach((weight, k) => { g.font = `${weight} ${h * 0.74}px ${MONO}`; set.forEach((s, i) => g.fillText(s, ((i % 32) + 0.5) * w, (Math.floor(i / 32) + k * 8 + 0.54) * h)); });
      gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      const solid = text.length < 2000 ? [...text, ' '] : text, grid = new Uint8Array(256 * 128).map((_, i) => at.get(solid[i % solid.length]) ?? 0);
      gl.activeTexture(gl.TEXTURE2); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, 256, 128, 0, gl.ALPHA, gl.UNSIGNED_BYTE, grid);
    };
    const measure = () => {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2), fine = w > 860 ? w / Math.round(w / Math.max(5.6, w / 330)) : 4.2;
      if (d !== dpr || fine !== cw) { dpr = d; cw = fine; ch = fine * 1.62; dirty = true; }
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); cols = Math.round(w / cw); rows = Math.round(h / ch);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols * detail, rows * detail, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene, 0);
      const wide = w > 860, half = w / h / 2; dive = innerHeight * 1.25;
      stops = [...document.querySelectorAll<HTMLElement>('[data-form]')].map((el) => {
        const b = el.getBoundingClientRect(), form = +el.dataset.form!, big = el.dataset.big !== undefined;
        // On small screens the closing robot fits its face in the space left above the heading at the very end of the page.
        const room = 1 - (b.bottom - (el.querySelector('h2') ?? el).getBoundingClientRect().top) / h, peek = Math.max(0.2, Math.min(half * 2.8, 0.72, room * 2.1));
        const pose: Pose = form === 8 ? { x: wide ? half * 0.7 : half * 0.86, y: 0, s: wide ? 1.25 : 0.9, l: wide ? 1 : 0.3 } : form === 9 ? { x: wide ? half * 0.6 : half * 0.1, y: wide ? 0 : 0.27, s: wide ? Math.min(0.95, half) : 0.5, l: 1 } : wide ? { x: half * (big ? 0.46 : 0.5), y: big ? -0.05 : 0, s: Math.min(big ? 1.62 : 1.14, half * (big ? 1.75 : 1.25)), l: 1 } : el.id === 'contact' ? { x: 0, y: 0.5 - room / 2 - peek * 0.05, s: peek, l: 1 } : { x: 0, y: big ? 0.16 : form === 1 ? 0.2 : 0.07, s: Math.min(half * 2.8, big ? 1 : 0.62), l: 1 };
        const lamps = el.dataset.lamps ? (JSON.parse(el.dataset.lamps) as [Lamp, Lamp]) : ([WARM, COOL] as [Lamp, Lamp]);
        return { top: b.top + scrollY, end: b.bottom + scrollY, form, pose, lamps };
      });
    };
    const near = () => { const y = scrollY + innerHeight / 2; return stops.find((s) => y < s.end) ?? stops[stops.length - 1]; };

    let from = 0, to = 0, k = 1, now: Pose | null = null, last = 0, id = 0, deep = 0, arrive = 0, blink = 0, nextBlink = 2, hit = 9, cheer = 0, nextCheer = 5;
    const lampA: Lamp = [...WARM], lampB: Lamp = [...COOL], ring = [0, 0];
    const mouse = [-9999, -9999], look = [0, 0], face = [0, 0];
    const draw = (t: number, dt: number) => {
      if (dirty) letters();
      const stop = near(); if (!stop) return;
      if (dt === Infinity) { from = to = Math.max(0, stop.form); k = 1; now = { ...stop.pose }; }
      now ??= { ...stop.pose };
      const goal = calm.matches || stop !== stops[0] ? 0 : Math.min(1, Math.max(0, scrollY / dive)); // Safari bounces past the top, where scrollY is negative.
      if (stop.form !== to && k >= 1) {
        // Leaving or entering through the visor: cut in the dark, then let the next thing arrive.
        if (deep > 0.6 || (stop === stops[0] && scrollY > dive * 0.6)) { from = to = stop.form; now = { ...stop.pose, s: stop.pose.s * 0.55, l: 0 }; deep = stop === stops[0] ? 1 : 0; }
        else { from = to; to = stop.form; k = 0; }
      }
      k = Math.min(1, k + dt / 0.8);
      if (k === 1) from = to;
      const ease = 1 - Math.exp(-dt * 4.5);
      for (const p of ['x', 'y', 's', 'l'] as const) now[p] += (stop.pose[p] - now[p]) * (dt === Infinity ? 1 : ease);
      face[0] += (look[0] - face[0]) * ease; face[1] += (look[1] - face[1]) * ease;
      deep += (goal - deep) * (dt === Infinity ? 1 : 1 - Math.exp(-dt * 9));
      const lit = dt === Infinity ? 1 : 1 - Math.exp(-dt * 3);
      for (const i of [0, 1, 2]) { lampA[i] += (stop.lamps[0][i] - lampA[i]) * lit; lampB[i] += (stop.lamps[1][i] - lampB[i]) * lit; }
      if (dt === Infinity) arrive = 1; else {
        arrive = Math.min(1, arrive + dt / 1.8); hit += dt * 0.9;
        typing = Math.max(0, typing - dt * 1.6);
        if (t > nextBlink || nextBlink - t > 8) { nextBlink = t + 2.2 + Math.random() * 3.5; blink = 1; }
        blink = Math.max(0, blink - dt * 6);
      }
      const hero = document.getElementById('top'); if (hero) { hero.style.setProperty('--dive', deep.toFixed(3)); (hero.firstElementChild as HTMLElement).style.visibility = deep > 0.3 ? 'hidden' : ''; }
      if (typing > 0.2 || hit < 1) cheer = 1.6; else if (t > nextCheer || nextCheer - t > 20) { nextCheer = t + 9; cheer = 1.4; }
      cheer = deep > 0.02 ? 0 : Math.max(0, cheer - (dt === Infinity ? 0 : dt));
      const beat = calm.matches ? 0 : Math.max(typing, Math.abs(Math.sin(t * 2.6)) ** 6), nod = to === 0 && !calm.matches ? Math.sin(t * 5.2) * 0.035 : 0;
      const facing = 1 - smooth(0, 0.45, deep), size = now.s * (DEEP / now.s) ** (deep ** 1.35), in_ = smooth(0.05, 0.6, deep), px = now.x * (1 - in_) - EYE[0] * size * in_, py = now.y * (1 - in_) - EYE[1] * size * in_;
      const human = to === 0, turn = human ? 0.26 - face[0] * 0.55 + Math.sin(t * 0.4) * 0.08 : Math.sin(t * 0.55) * 0.5 - face[0] * 0.4 - 0.2;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, cols * detail, rows * detail); gl.useProgram(one.p);
      const u = one.u; gl.uniform2f(u.R, cols * detail, rows * detail); gl.uniform2f(u.C, cw, ch); gl.uniform2f(u.V, turn * facing, (face[1] * 0.3 + Math.sin(t * 0.5) * 0.03 + nod) * facing);
      gl.uniform3f(u.P, px, py, size); gl.uniform1f(u.T, scrollY / innerHeight * 1.6 + t * 0.25); gl.uniform3fv(u.X, lampA); gl.uniform3fv(u.Y, lampB); gl.uniform1f(u.G, cheer > 0 ? 1 : 0); gl.uniform1f(u.O, beat);
      gl.uniform3f(u.E, face[0] * facing, -face[1] * facing, deep > 0.1 ? 0 : Math.sin(blink * Math.PI)); gl.uniform1f(u.A, from); gl.uniform1f(u.B, to); gl.uniform1f(u.K, k * k * (3 - 2 * k)); gl.uniform1f(u.L, now.l);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(two.p);
      const v = two.u; gl.uniform1i(v.S, 0); gl.uniform1i(v.G, 1); gl.uniform1i(v.W, 2); gl.uniform2f(v.R, cv.width, cv.height); gl.uniform2f(v.N, cols, rows);
      gl.uniform2f(v.M, mouse[0] * dpr, mouse[1] * dpr); gl.uniform1f(v.T, t); gl.uniform3fv(v.X, lampA); gl.uniform3fv(v.Y, lampB); gl.uniform3f(v.U, ring[0] * dpr, ring[1] * dpr, Math.min(hit, 1)); gl.uniform1f(v.I, 1 - (1 - arrive) ** 3); gl.uniform1f(v.Q, 128);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (ms: number) => {
      // On a slow graphics chip, sculpt with fewer pixels rather than fewer frames.
      const gap = ms - last; if (detail > 1 && gap > 30 && gap < 400) { if (++slow > 30) { detail = 1; measure(); } } else slow = Math.max(0, slow - 1);
      draw((ms / 1000) % 3600, Math.min(0.1, (ms - last) / 1000)); last = ms; id = requestAnimationFrame(frame);
    };
    const still = () => draw(0, Infinity);
    const start = () => {
      cancelAnimationFrame(id); removeEventListener('scroll', still); removeEventListener('figure', still);
      if (calm.matches) { still(); addEventListener('scroll', still, { passive: true }); addEventListener('figure', still); } else id = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => { if (e.pointerType === 'touch') return; mouse[0] = e.clientX; mouse[1] = e.clientY; const at = innerWidth * 0.73; look[0] = Math.max(-1, Math.min(1, (e.clientX - at) / (innerWidth * 0.5))); look[1] = (e.clientY / innerHeight - 0.42) * 2; };
    const tap = (e: PointerEvent) => { ring[0] = e.clientX; ring[1] = e.clientY; hit = 0; if (calm.matches) { hit = 9; still(); } };
    const fit = () => { measure(); if (calm.matches) still(); };
    const watch = new ResizeObserver(fit); measure(); watch.observe(document.body); watch.observe(cv); start();
    document.fonts.load(`500 20px ${MONO}`).then(() => { dirty = true; if (calm.matches) still(); });
    addEventListener('pointermove', move); addEventListener('pointerdown', tap); calm.addEventListener('change', start);
    return () => { cancelAnimationFrame(id); watch.disconnect(); removeEventListener('scroll', still); removeEventListener('figure', still); removeEventListener('pointermove', move); removeEventListener('pointerdown', tap); calm.removeEventListener('change', start); };
  }, []);
  return <div className="figure" aria-hidden="true"><canvas ref={ref} /></div>;
}
