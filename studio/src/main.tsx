import '@fontsource-variable/host-grotesk';
import './index.css';
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { email, jobs, links, projects, resume, tools } from '../../code/src/content';
import { about, finishes, highlights, inside, intro, line } from './content';
import type { Pose, Stage } from './stage';
import { Voice } from './voice';
import planora from './shots/planora.webp';
import visora from './shots/visora.webp';
import offerly from './shots/offerly.webp';

const shots: Record<string, string> = { Planora: planora, Visora: visora, Offerly: offerly }, live = projects.filter((p) => shots[p.title]), rest = projects.filter((p) => !shots[p.title]);
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x: number) => Math.min(1, Math.max(0, x)), ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far a tall section has been scrolled, from 0 to 1. */
const through = (el: Element) => { const b = el.getBoundingClientRect(); return clamp(-b.top / Math.max(1, b.height - innerHeight)); };

/** What the laptop shows first: a warm wallpaper that says hi, or the line being spoken. */
function paint(c: CanvasRenderingContext2D, t: number, said: string | null, open: number) {
  const W = 1600, H = 1000, blob = (x: number, y: number, r: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  c.fillStyle = '#ffb27a'; c.fillRect(0, 0, W, H); blob(300 + Math.sin(t * 0.5) * 130, 860, 900, '#ff5a1fff'); blob(1330, 190 + Math.cos(t * 0.4) * 110, 850, '#ffe3c2ff'); blob(1180 + Math.cos(t * 0.6) * 140, 920, 680, '#c21f4cff'); blob(420, 130 + Math.sin(t * 0.7) * 70, 560, '#ffcf70ff');
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; const font = (s: number, w = 600) => { c.font = `${w} ${s}px -apple-system, "SF Pro Display", "Host Grotesk Variable", system-ui, sans-serif`; };
  if (!said) { font(330, 700); c.fillText('hi.', W / 2, H / 2 - 20); return; }
  font(92); const words = said.split(' '), lines: string[] = ['']; for (const w of words) { const l = lines.at(-1)!; if (c.measureText(`${l} ${w}`).width > 1240 && l) lines.push(w); else lines[lines.length - 1] = l ? `${l} ${w}` : w; } lines.forEach((l, i) => c.fillText(l, W / 2, 440 + (i - (lines.length - 1) / 2) * 112));
  for (let i = 0; i < 27; i++) { const h = 14 + open * 120 * Math.abs(Math.sin(i * 1.7 + t * 9)) * (1 - Math.abs(i - 13) / 15); c.beginPath(); c.roundRect(W / 2 + (i - 13) * 24 - 6, 800 - h / 2, 12, h, 6); c.fill(); }
}

function App() {
  const canvas = useRef<HTMLCanvasElement>(null), voice = useRef<Voice>(null), laptop = useRef<Stage>(null), cards = useRef<HTMLUListElement>(null), [said, setSaid] = useState(-1), [silent, setSilent] = useState(false), [state, setState] = useState<'' | 'ready' | 'flat'>(''), [copied, setCopied] = useState('Copy my email'), [finish, setFinish] = useState(0), [edge, setEdge] = useState(-1);
  useEffect(() => {
    const el = canvas.current!, v = (voice.current = new Voice()), root = document.documentElement, $ = (s: string) => document.querySelector(s)!, all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)], off = new AbortController(), on = { signal: off.signal, passive: true }; let stage: Stage | undefined, gone = false;
    v.onLine = (i, mode) => { setSaid(i); setSilent(mode === 'silent'); };
    const hero = $('#hello'), work = $('#work'), part = $('#inside'), head = $('#hello .pin > div') as HTMLElement, pw = all('#work .panel'), pi = all('#inside .panel'), words = all('.fill span');
    // Text that follows the scroll
    const panels = (list: HTMLElement[], at: number) => list.forEach((p, i) => { const d = at - i, a = clamp(1.9 - Math.abs(d) * 4.2); p.style.opacity = `${a}`; p.style.transform = quiet ? '' : `translateY(${-d * 70}px)`; p.style.visibility = a > 0.01 ? 'visible' : 'hidden'; });
    const where = (p: number, n: number, from: number) => clamp((p - from) / (1 - from)) * (n - 1 + 0.5) - 0.0;
    const hold = (x: number, n: number) => { const i = Math.min(n - 1, Math.floor(x)), f = x - i; return Math.min(n - 1, i + ease((f - 0.55) / 0.45)); };
    const read = () => {
      const h = through(hero), a = clamp(1 - h * 3.2); head.style.opacity = `${a}`; head.style.transform = quiet ? '' : `translateY(${-h * 160}px)`; head.style.visibility = a > 0.01 ? 'visible' : 'hidden';
      panels(pw, hold(where(through(work), pw.length, 0), pw.length) + (work.getBoundingClientRect().top > innerHeight * 0.25 ? -1 : 0)); const q = through(part); panels(pi, q < 0.13 ? -1 : hold(where(q, pi.length, 0.13), pi.length)); ($('#inside .open') as HTMLElement).style.opacity = `${clamp(1 - q * 11)}`;
      const f = $('.fill').getBoundingClientRect(), done = clamp((innerHeight * 0.82 - f.top) / (f.height + innerHeight * 0.28)) * words.length; words.forEach((w, i) => { w.style.opacity = `${0.22 + 0.78 * clamp(done - i)}`; });
      const dark = part.getBoundingClientRect(); root.classList.toggle('dark', dark.top < innerHeight && dark.bottom > 0); root.classList.toggle('on-hero', h < 0.95); root.classList.toggle('bar-dark', dark.top < 40 && dark.bottom > 40);
      const seen = [hero, work, part].some((s) => { const b = s.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; }); stage?.show(seen && !document.hidden);
    };
    addEventListener('scroll', read, on); addEventListener('resize', () => { stage?.size(); read(); }, on); document.addEventListener('visibilitychange', read, on); read();
    void import('./stage').then(({ Stage }) => {
      if (gone) return; try { stage = new Stage(el, quiet); } catch { setState('flat'); return; } const s = (laptop.current = stage), pics = live.map((p) => s.load(shots[p.title])), c = s.hello.getContext('2d')!; let begun = 0, drawn = -1, warm = 0;
      s.frame = (t) => {
        if (!begun && document.fonts.status === 'loaded') s.tex.needsUpdate = true; if (!begun) begun = t || 0.001; if (warm < pics.length && t > 2 && pics[warm].image) s.warm(pics[warm++]);
        const tall = innerWidth / innerHeight < 1.05, w = innerWidth, ih = innerHeight, drift = quiet ? 0 : Math.sin(t * 0.5) * 0.03, up = quiet ? 1 : ease((t - begun - 0.25) / 1.9), h = through(hero), face = v.face(), part01 = part.getBoundingClientRect().top < ih;
        // The laptop may be no larger than the room under the headline.
        const below = (l: HTMLElement[]) => ih - Math.max(...l.map((p) => p.offsetTop + p.offsetHeight)), row = hero.querySelector('.actions') as HTMLElement, under = head.offsetTop + (row.offsetParent === head ? row.offsetTop : row.offsetTop - head.offsetTop) + row.offsetHeight, room = ih - under - 24, fit = Math.min(tall ? 0.84 : 0.6, room / (w * 0.9)), low = 0.5 - (ih - (tall ? Math.max(ih * 0.03, (room - fit * w * 0.86) * 0.45) : ih * 0.03) - fit * w * 0.155) / ih, full = Math.min(0.94, (ih * 0.96) / (w * 0.8)), base = { part: -1, apart: 0, dark: 0 };
        const first: Pose = { ...base, x: 0, y: low - mix(-0.03, 0, up), size: fit, yaw: drift, pitch: mix(0.5, 0.17, up), open: mix(0.02, 1.83, up) }, big: Pose = { ...base, x: 0, y: -0.3, size: full, yaw: 0, pitch: 0.1, open: 1.68 };
        let pose: Pose = lerp(first, big, ease(h / 0.8));
        if (!part01) {
          const wp = through(work), enter = ease(1 - work.getBoundingClientRect().top / ih), x = hold(where(wp, live.length, 0), live.length), side: Pose = tall ? { ...base, x: -0.02, y: -0.3, size: Math.min(0.74, (below(pw) - 24) / (w * 0.86)), yaw: -0.38, pitch: 0.2, open: 1.85 } : { ...base, x: 0.185, y: -0.2, size: Math.min(0.45, (ih * 0.64) / (w * 0.8)), yaw: -0.46, pitch: 0.2, open: 1.85 };
          side.yaw += drift - x * Math.PI * 2; pose = lerp(pose, side, enter); const i = enter < 0.5 ? -1 : Math.round(x);
          if (i < 0) { const lineNow = face.line >= 0 ? intro[face.line].text : null; if (t - drawn > (lineNow ? 0.03 : 0.06) && !(quiet && drawn >= 0 && !lineNow)) { paint(c, quiet ? 1 : t, lineNow, face.open); s.tex.needsUpdate = true; drawn = t; } s.laptop.show(s.tex); } else s.laptop.show(pics[i].image ? pics[i] : s.tex);
        } else {
          const q = through(part), open = ease(q / 0.13), x = q < 0.1 ? -1 : Math.round(hold(where(q, inside.length, 0.13), inside.length)), a: Pose = { ...base, x: 0, y: -0.3, size: Math.min(tall ? 0.8 : 0.46, (ih * 0.5) / (w * 0.8)), yaw: 0.15, pitch: 0.26, open: 1.8 };
          const b: Pose = tall ? { ...base, x: 0, y: x > 1 ? -0.16 : -0.25, size: x > 1 ? Math.min(0.78, (below(pi) - 80) / (w * 0.72)) : Math.min(0.66, (below(pi) - 90) / (w * 1.56)), yaw: -0.55, pitch: x > 1 ? 0.8 : 0.46, open: 1.72, apart: 1, part: x } : { ...base, x: 0.195, y: x > 1 ? 0 : -0.19, size: x > 1 ? Math.min(0.46, (ih * 0.7) / (w * 0.8)) : Math.min(0.37, (ih * 0.48) / (w * 0.8)), yaw: -0.58, pitch: x > 1 ? 0.82 : 0.44, open: 1.72, apart: 1, part: x }; b.yaw += q * 0.5; pose = lerp(a, b, open); pose.part = x; s.laptop.show(pics[0].image ? pics[0] : s.tex);
        }
        return pose;
      };
      s.start(); setState('ready'); read();
    });
    const list = cards.current!, tell = () => setEdge(list.scrollLeft < 8 ? -1 : list.scrollLeft + list.clientWidth > list.scrollWidth - 8 ? 1 : 0); list.addEventListener('scroll', tell, on); addEventListener('resize', tell, on);
    return () => { gone = true; off.abort(); v.stop(); stage?.dispose(); };
  }, []);
  const talking = said >= 0, toggle = () => { const v = voice.current!; if (v.talking) v.stop(); else { scrollTo({ top: 0, behavior: quiet ? 'auto' : 'smooth' }); v.start(); setSaid((s) => Math.max(s, 0)); } }, slide = (d: number) => cards.current!.scrollBy({ left: d * (cards.current!.firstElementChild!.clientWidth + 20), behavior: quiet ? 'auto' : 'smooth' });
  const copy = () => navigator.clipboard.writeText(email).then(() => setCopied('Copied'), () => setCopied(email)).then(() => setTimeout(() => setCopied('Copy my email'), 3000)), arrow = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
  return (
    <div className={state}>
      <a className="skip" href="#work">Skip to my work</a>
      <canvas ref={canvas} aria-hidden="true" />
      <header className="bar"><div><a href="#hello" className="name">Siddharth Soni</a><nav aria-label="Main">{[['Work', 'work'], ['Inside', 'inside'], ['Experience', 'experience'], ['Contact', 'contact']].map(([n, id]) => <a key={id} href={`#${id}`}>{n}</a>)}</nav><a className="pill small" href={resume} target="_blank" rel="noreferrer">Résumé</a></div></header>
      <main>
        <section id="hello" className="stage"><div className="pin"><div><h1>Siddharth Soni</h1><p>{line}</p><p className="actions"><button type="button" className="pill" onClick={toggle}>{talking ? 'Stop' : 'Hear my intro'}</button><a className="pill line" href="#contact">Say hello</a></p></div></div></section>
        <section id="work" className="stage"><h2 className="sr">My work</h2><div className="pin">{live.map((p) => <article key={p.title} className="panel"><h3>{p.title}</h3><p>{p.text}</p><p><a className="pill" href={p.live} target="_blank" rel="noreferrer">Open {p.title}</a></p><img className="flat-only" src={shots[p.title]} alt="" width="1600" height="1000" loading="lazy" /></article>)}</div></section>
        <section id="about" className="solid white"><div className="wrap"><p className="fill" aria-label={about}>{about.split(' ').map((w, i) => <span key={i} aria-hidden="true">{w} </span>)}</p></div></section>
        <section className="solid"><div className="wrap row"><h2>Get the highlights.</h2><p className="arrows"><button type="button" onClick={() => slide(-1)} disabled={edge < 0} aria-label="Earlier highlights">{arrow('M14.5 6l-6 6 6 6')}</button><button type="button" onClick={() => slide(1)} disabled={edge > 0} aria-label="More highlights">{arrow('M9.5 6l6 6-6 6')}</button></p></div>
          <ul className="cards" ref={cards} tabIndex={0} aria-label="Highlights">{highlights.map((c) => <li key={c.big} className={c.look}><h3>{c.big}</h3><p>{c.text}</p></li>)}</ul></section>
        <section id="inside" className="stage"><div className="pin"><h2 className="open">Take a look inside.</h2>{inside.map((p) => <article key={p.title} className="panel"><h3>{p.title}</h3><p>{p.text}</p><p className="with">{p.with}</p></article>)}<div className="finish" role="group" aria-label="Laptop colour">{finishes.map(([n, c], i) => <button key={n} type="button" aria-pressed={finish === i} aria-label={n} style={{ ['--c' as string]: c }} onClick={() => { setFinish(i); laptop.current?.laptop.paint(c); }} />)}<span aria-hidden="true">{finishes[finish][0]}</span></div></div></section>
        <section id="experience" className="solid white"><div className="wrap"><h2>Where I’ve worked.</h2><ol className="jobs">{jobs.map((j) => <li key={j.place}><div><h3>{j.place}</h3><p>{j.role.replace(/-(?=\d)/g, '\u2011')}</p><p>{j.when}</p></div><ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul></li>)}</ol></div></section>
        <section className="solid"><div className="wrap"><h2>More things I’ve made.</h2><ul className="tiles">{rest.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p><p className="go">{p.live && <a href={p.live} target="_blank" rel="noreferrer">Open<span className="sr"> {p.title}</span></a>}{p.code && <a href={p.code} target="_blank" rel="noreferrer">See the code<span className="sr"> for {p.title}</span></a>}</p></li>)}</ul></div></section>
        <section className="solid white"><div className="wrap"><h2>Tech specs</h2><dl>{tools.map(([names, from]) => <div key={from}><dt>{from}</dt><dd>{names.join(', ')}</dd></div>)}</dl></div></section>
      </main>
      <footer id="contact" className="solid end"><div className="wrap"><h2>Let’s build something.</h2><p>Have a role, a product or an idea in mind? Write to me.</p><p className="actions"><a className="pill" href={`mailto:${email}`}>Email me</a><button type="button" className="pill line" onClick={copy} aria-live="polite">{copied}</button></p><p className="links">{links.map(([k, href]) => <a key={k} href={href} target="_blank" rel="noreferrer me">{k}</a>)}</p></div></footer>
      <p className={talking ? 'caption' : 'sr'} aria-live="polite">{talking && <span>{intro[said].text}</span>}{talking && silent && <small>This browser has no voice, so here are the words.</small>}</p>
    </div>
  );
}
const lerp = (a: Pose, b: Pose, t: number): Pose => { const o = { ...b }; for (const k of Object.keys(a) as (keyof Pose)[]) if (k !== 'part') o[k] = mix(a[k], b[k], t); return o; };
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
