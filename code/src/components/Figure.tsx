import { useEffect, useRef } from 'react';
import { figure, print } from '../figure.frag';

/** What the figure is written in. Contact swaps it for the visitor's own words. */
let words = figure, dirty = true;
export const write = (text: string) => { words = text.trim() || figure; dirty = true; dispatchEvent(new Event('figure')); };

type Pose = { x: number; y: number; s: number; l: number };
const MONO = '"Martian Mono Variable", monospace';

/** One fixed canvas behind the page. Any element with data-form is a stop: near the middle of the screen, it decides the shape. */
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

    let detail = 2, slow = 0, dpr = 1, cw = 8, ch = 13, cols = 1, rows = 1, stops: { at: number; form: number; pose: Pose }[] = [];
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
      const wide = w > 860, half = w / h / 2;
      stops = [...document.querySelectorAll<HTMLElement>('[data-form]')].map((el) => {
        const b = el.getBoundingClientRect(), form = +el.dataset.form!, big = el.dataset.big !== undefined;
        const pose = form < 0 ? null : wide ? { x: half * (big ? 0.46 : 0.5), y: big ? -0.05 : 0, s: Math.min(big ? 1.62 : 1.14, half * (big ? 1.75 : 1.25)), l: 1 } : { x: 0, y: big ? 0.16 : 0.2, s: Math.min(half * 2.8, big ? 1 : 0.62), l: 1 };
        return { at: b.top + scrollY + b.height / 2, form, pose: pose ?? { x: wide ? half * 0.5 : 0, y: 0, s: 0.8, l: 0 } };
      });
    };
    const near = () => { const y = scrollY + innerHeight / 2; return stops.reduce((a, b) => (Math.abs(b.at - y) < Math.abs(a.at - y) ? b : a), stops[0]); };

    let from = 0, to = 0, k = 1, now: Pose | null = null, last = 0, id = 0;
    const mouse = [-9999, -9999], look = [0, 0], face = [0, 0];
    const draw = (t: number, dt: number) => {
      if (dirty) letters();
      const stop = near(); if (!stop) return;
      if (dt === Infinity) { from = to = Math.max(0, stop.form); k = 1; now = { ...stop.pose }; }
      now ??= { ...stop.pose };
      if (stop.form >= 0 && stop.form !== to && k >= 1) { from = to; to = stop.form; k = 0; }
      k = Math.min(1, k + dt / 0.8);
      const ease = 1 - Math.exp(-dt * 4.5);
      for (const p of ['x', 'y', 's', 'l'] as const) now[p] += (stop.pose[p] - now[p]) * (dt === Infinity ? 1 : ease);
      face[0] += (look[0] - face[0]) * ease; face[1] += (look[1] - face[1]) * ease;
      const human = to === 0, turn = human ? 0.26 - face[0] * 0.55 + Math.sin(t * 0.4) * 0.08 : Math.sin(t * 0.55) * 0.5 - face[0] * 0.4 - 0.2;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, cols * detail, rows * detail); gl.useProgram(one.p);
      const u = one.u; gl.uniform2f(u.R, cols * detail, rows * detail); gl.uniform2f(u.C, cw, ch); gl.uniform2f(u.V, turn, face[1] * 0.3 + Math.sin(t * 0.5) * 0.03);
      gl.uniform3f(u.P, now.x, now.y, now.s); gl.uniform1f(u.A, from); gl.uniform1f(u.B, to); gl.uniform1f(u.K, k * k * (3 - 2 * k)); gl.uniform1f(u.L, now.l);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(two.p);
      const v = two.u; gl.uniform1i(v.S, 0); gl.uniform1i(v.G, 1); gl.uniform1i(v.W, 2); gl.uniform2f(v.R, cv.width, cv.height); gl.uniform2f(v.N, cols, rows);
      gl.uniform2f(v.M, mouse[0] * dpr, mouse[1] * dpr); gl.uniform1f(v.T, t); gl.uniform1f(v.Q, 128);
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
    const size = () => { measure(); if (calm.matches) still(); };
    const watch = new ResizeObserver(size); measure(); watch.observe(document.body); watch.observe(cv); start();
    document.fonts.load(`500 20px ${MONO}`).then(() => { dirty = true; if (calm.matches) still(); });
    addEventListener('pointermove', move); calm.addEventListener('change', start);
    return () => { cancelAnimationFrame(id); watch.disconnect(); removeEventListener('scroll', still); removeEventListener('figure', still); removeEventListener('pointermove', move); calm.removeEventListener('change', start); };
  }, []);
  return <div className="figure" aria-hidden="true"><canvas ref={ref} /></div>;
}
