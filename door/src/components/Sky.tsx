import { useEffect, useRef } from 'react';
import { sky } from '../sky.frag';

type Pose = { n: number; w: number; x: number; s: number; f: number; h: number };
const mix = (a: Pose, b: Pose, t: number): Pose => ({ n: a.n + (b.n - a.n) * t, w: a.w + (b.w - a.w) * t, x: a.x + (b.x - a.x) * t, s: a.s * (b.s / a.s) ** t, f: a.f + (b.f - a.f) * t, h: a.h + (b.h - a.h) * t });

/** One fixed scene behind the page. Scrolling moves it from sunset, through night, to dawn. */
export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, gl = cv.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) { cv.remove(); return; }
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, sky]] as const) {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('Sky shader failed', gl.getProgramInfoLog(prog)); cv.remove(); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['R', 'M', 'D', 'T', 'N', 'W', 'F', 'H'].map((k) => [k, gl.getUniformLocation(prog, k)]));

    let stops: [number, Pose][] = [], quality = Math.min(devicePixelRatio || 1, 1.5), now: Pose | null = null;
    const m = [0, 0], aim = [0, 0];
    const measure = () => {
      const vw = innerWidth, vh = cv.clientHeight, wide = vw > vh, half = vw / vh / 2, top = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + scrollY;
      // On phones the doorway stands below the words, however tall they run. At night it is far off, out in the page margin.
      const gut = parseFloat(getComputedStyle(document.querySelector('.hero')!).paddingRight) / vh;
      const under = (id: string, horizon: number) => {
        const box = document.getElementById(id)!, copy = box.querySelector('.actions')!;
        const end = (copy.getBoundingClientRect().bottom - box.getBoundingClientRect().top) / vh;
        return Math.min(0.72, Math.max(0.2, (0.5 - horizon - end - 0.025) / 0.6));
      };
      // With no room below the words, a small door stands to the right of the buttons instead.
      const aside = (s: number) => (s > 0.24 ? 0 : half * 0.62), duskSize = under('top', -0.33), dawnSize = under('contact', -0.31);
      const dusk: Pose = { n: 0, w: 0, x: wide ? half * 0.64 : aside(duskSize), s: wide ? 1 : duskSize, f: 1, h: wide ? -0.25 : -0.33 };
      const night: Pose = { n: 1, w: 0, x: half - gut / 2, s: Math.min(0.12, (gut * 0.8) / 0.33), f: 1, h: -0.33 };
      const dawn: Pose = { n: 0, w: 1, x: wide ? half * 0.5 : aside(dawnSize), s: wide ? 1.22 : dawnSize, f: 0, h: wide ? -0.32 : -0.31 };
      const end = top('contact');
      stops = [[0, dusk], [vh * 0.12, dusk], [top('access'), night], [end - vh * 1.5, night], [end - vh * 0.6, dawn], [end + 1e5, dawn]];
      cv.width = Math.round(cv.clientWidth * quality); cv.height = Math.round(vh * quality); gl.viewport(0, 0, cv.width, cv.height);
    };
    const pose = () => {
      const y = scrollY, i = Math.max(0, stops.findIndex(([at]) => at > y) - 1), [p, q] = [stops[i], stops[i + 1]];
      const t = Math.min(1, Math.max(0, (y - p[0]) / Math.max(1, q[0] - p[0])));
      return mix(p[1], q[1], t * t * (3 - 2 * t));
    };
    const draw = (t: number, k: number) => {
      const to = pose(); now = now ? mix(now, to, k) : to;
      gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.M, m[0], m[1]); gl.uniform2f(u.D, now.x, now.s);
      gl.uniform1f(u.T, t); gl.uniform1f(u.N, now.n); gl.uniform1f(u.W, now.w); gl.uniform1f(u.F, now.f); gl.uniform1f(u.H, now.h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let id = 0, last = 0, slow = 0;
    const frame = (ms: number) => {
      // On a slow graphics chip, draw fewer pixels rather than fewer frames.
      const gap = ms - last; last = ms;
      if (gap > 26 && gap < 400) { if (++slow > 24 && quality > 0.5) { quality = Math.max(0.5, quality * 0.75); slow = 0; measure(); } } else slow = Math.max(0, slow - 1);
      m[0] += (aim[0] - m[0]) * 0.06; m[1] += (aim[1] - m[1]) * 0.06;
      draw((ms / 1000) % 3600, 0.16); id = requestAnimationFrame(frame);
    };
    const still = () => draw(9, 1);
    const start = () => { cancelAnimationFrame(id); removeEventListener('scroll', still); if (calm.matches) { still(); addEventListener('scroll', still, { passive: true }); } else id = requestAnimationFrame(frame); };
    const move = (e: PointerEvent) => { if (e.pointerType !== 'touch') { aim[0] = (e.clientX / innerWidth) * 2 - 1; aim[1] = 1 - (e.clientY / innerHeight) * 2; } };
    const watch = new ResizeObserver(() => { measure(); if (calm.matches) still(); });
    measure(); watch.observe(document.body); watch.observe(cv); start();
    addEventListener('pointermove', move); calm.addEventListener('change', start);
    return () => { cancelAnimationFrame(id); watch.disconnect(); removeEventListener('scroll', still); removeEventListener('pointermove', move); calm.removeEventListener('change', start); };
  }, []);
  return <div className="sky" aria-hidden="true"><canvas ref={ref} /></div>;
}
