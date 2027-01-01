import '@fontsource/young-serif';
import '@fontsource-variable/schibsted-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './index.css';
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { email, jobs, links, projects, resume, tools } from '../../code/src/content';
import { headline, intro, line } from './content';
import type { Stage } from './stage';
import { Voice } from './voice';
import planora from './shots/planora.webp';
import visora from './shots/visora.webp';
import offerly from './shots/offerly.webp';

const shots: Record<string, string> = { Planora: planora, Visora: visora, Offerly: offerly };
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;

function App() {
  const canvas = useRef<HTMLCanvasElement>(null), voice = useRef<Voice>(null), [said, setSaid] = useState(-1), [silent, setSilent] = useState(false), [ready, setReady] = useState(false), [copied, setCopied] = useState('Copy my email');
  useEffect(() => {
    const el = canvas.current!, v = (voice.current = new Voice()); let stage: Stage | undefined, gone = false, seen = 0, until = quiet ? 0 : 3.6; const off = new AbortController(), on = { signal: off.signal, passive: true };
    v.onLine = (i, mode) => { setSaid(i); setSilent(mode === 'silent'); };
    void import('./stage').then(({ Stage }) => {
      if (gone) return; try { stage = new Stage(el, quiet); } catch { return; } const s = stage, end = document.getElementById('contact')!;
      s.tick = (t) => {
        const f = v.face(), me = s.me; me.speaking = f.line >= 0; me.mouthOpen = f.open; me.mouthWide = f.wide; if (me.speaking) until = 0;
        const atEnd = end.getBoundingClientRect().top < innerHeight * 0.55; if (t - seen > 4 || me.speaking) me.gaze.set(Math.sin(t * 0.4) * 0.16, 0.02);
        me.gesture = f.line >= 0 ? intro[f.line].does : quiet ? 'idle' : t < until || (atEnd && t % 9 < 4) ? 'wave' : t % 17 > 13.5 ? 'show' : 'idle'; me.glad = me.gesture === 'wave' || me.gesture === 'hello' ? 1 : 0.75;
        if (t > seen) clock = t;
      };
      let clock = 0; s.start(); setReady(true); void document.fonts.ready.then(() => { if (!gone) s.size(); });
      addEventListener('resize', () => s.size(), on); addEventListener('pointermove', (e) => { seen = clock; s.aim(e.clientX, e.clientY); }, on);
      addEventListener('click', (e) => { if (!(e.target as Element).closest('a, button') && (e.target as Element).closest('.hero, .contact') && s.hit(e.clientX, e.clientY) && !quiet) s.me.jump(); }, on);
      // Nothing is drawn while the sections cover him.
      const body = document.querySelector('.cover')!, look = () => { const b = body.getBoundingClientRect(); s.show(!document.hidden && (b.top > 0 || b.bottom < innerHeight)); }; addEventListener('scroll', look, on); document.addEventListener('visibilitychange', look, on); look();
    });
    return () => { gone = true; off.abort(); v.stop(); stage?.dispose(); };
  }, []);
  const toggle = () => { const v = voice.current!; if (v.talking) v.stop(); else { v.start(); if (v.talking) setSaid((s) => Math.max(s, 0)); } }, on = said >= 0;
  const copy = () => navigator.clipboard.writeText(email).then(() => setCopied('Copied'), () => setCopied(email)).then(() => setTimeout(() => setCopied('Copy my email'), 3000));
  const talk = <button type="button" className="btn solid" onClick={toggle}><svg viewBox="0 0 24 24" aria-hidden="true">{on ? <rect x="6.5" y="6.5" width="11" height="11" rx="2" /> : <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3" />}</svg>{on ? 'Stop' : 'Hear my intro'}</button>;
  return (
    <>
      <a className="skip" href="#about">Skip to the text</a>
      <canvas ref={canvas} className={ready ? 'on' : ''} role="img" aria-label="Siddharth as a small 3D character, standing at his desk in a blue studio and waving" />
      <header className="top wrap"><a href="#hello" className="name">Siddharth</a><nav aria-label="Main">{['About', 'Experience', 'Projects', 'Contact'].map((n) => <a key={n} href={`#${n.toLowerCase()}`}>{n}</a>)}</nav></header>
      <section id="hello" className="hero wrap"><div><h1>{headline}</h1><p>{line}</p><div className="actions">{talk}<a className="btn" href="#projects">See my work</a></div></div></section>
      <main className="cover">
        <section id="about" className="paper"><div className="wrap about">
          <h2>I like the whole job, from the first screen to the server it runs on.</h2>
          <div><p>At Aquera Labs in Bengaluru I work on a platform that decides who can open what, for people and for AI agents. Before that I led a travel booking platform at Kabia Travels and a team of three at Cedcoss.</p><p>In my own time I build products that I use every day. Three of them are live.</p><p><a className="btn dark" href={resume} target="_blank" rel="noreferrer">Read my résumé</a></p></div>
          <dl>{tools.map(([names, from]) => <div key={from}><dt>{from}</dt><dd>{names.join(', ')}</dd></div>)}</dl>
        </div></section>
        <section id="experience" className="paper"><div className="wrap">
          <h2>Where I’ve worked</h2>
          <ol className="jobs">{jobs.map((j) => <li key={j.place}><p>{j.when}</p><div><h3>{j.place}</h3><p className="role">{j.role.replace(/-(?=\d)/g, '\u2011')}</p></div><ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul></li>)}</ol>
        </div></section>
        <section id="projects" className="night"><div className="wrap">
          <h2>Things I’ve built</h2>
          {projects.filter((p) => shots[p.title]).map((p) => <article key={p.title} className="work"><a href={p.live} target="_blank" rel="noreferrer" aria-label={`Open ${p.title}`}><img src={shots[p.title]} width="1280" height="800" alt={`${p.title} on a screen`} loading="lazy" decoding="async" /></a><div><h3>{p.title}</h3><p>{p.text}</p><ul>{p.points?.map((t) => <li key={t}>{t}</li>)}</ul><p><a className="btn solid" href={p.live} target="_blank" rel="noreferrer">Open {p.title}</a></p></div></article>)}
          <ul className="more">{projects.filter((p) => !shots[p.title]).map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p><p>{p.live && <a href={p.live} target="_blank" rel="noreferrer">Open<span className="sr"> {p.title}</span></a>}{p.code && <a href={p.code} target="_blank" rel="noreferrer">Code<span className="sr"> for {p.title}</span></a>}</p></li>)}</ul>
        </div></section>
      </main>
      <footer id="contact" className="contact wrap"><div><h2>Say hello</h2><p>Have a role, a product or an idea in mind? Write to me.</p><div className="actions"><a className="btn solid" href={`mailto:${email}`}>Email me</a><button type="button" className="btn" onClick={copy} aria-live="polite">{copied}</button></div></div><p className="links">{links.map(([k, href]) => <a key={k} href={href} target="_blank" rel="noreferrer me">{k}</a>)}</p></footer>
      <div className={on ? 'caption on' : 'caption'} aria-live="polite">{on && <><p key={said}>{intro[said].text}</p>{silent && <small>This browser has no voice, so here are the words.</small>}<button type="button" onClick={toggle} aria-label="Stop the intro"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg></button></>}</div>
    </>
  );
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
