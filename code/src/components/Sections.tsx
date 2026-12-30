import { Button } from '@astryxdesign/core/Button';
import { Theme } from '@astryxdesign/core/theme';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { email, heads, jobs, links, projects, resumeDownload, sentence, tools, type Project as Made } from '../content';
import { theme } from '../theme';
import { write } from './Figure';
import { ResumeViewer } from './ResumeViewer';

export function Hero() {
  return (
    <header className="hero wrap" id="top" data-form="0" data-big="">
      <div className="stage">
      <nav aria-label="Main"><a href="../work/">Work</a><a href="#work">Projects</a><a href="#experience">Experience</a><a href="#resume">Résumé</a><a href="#contact">Contact</a></nav>
      <div className="hero-copy">
        <h1>Siddharth <br />Soni</h1>
        <p className="lead">Full stack AI engineer in Bengaluru, building <span className="nb">sign-in</span> and access at Aquera Labs.</p>
        <p className="actions"><a className="btn solid" href="#work">See my work</a><a className="btn" href="#contact">Rewrite the head</a></p>
      </div>
      <p className="caption">Printed in its own source code. Click it.</p>
      </div>
    </header>
  );
}

/** Pick a word and see which others it leans on, the way a language model reads. */
export function Attention() {
  const [at, set] = useState('MCP');
  const box = useRef<HTMLParagraphElement>(null);
  const [arcs, setArcs] = useState<{ d: string; w: number }[]>([]);
  const sees = heads[at].sees;
  useLayoutEffect(() => {
    const el = box.current!;
    const lay = () => {
      const o = el.getBoundingClientRect(), mid = (w: string) => { const r = el.querySelector(`[data-word="${w}"]`)!.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height * 0.12, r.top - o.top]; };
      const [x1, y1] = mid(at);
      setArcs(Object.entries(sees).map(([w, k]) => { const [x2, y2] = mid(w), up = Math.min(y1, y2) - 14 - Math.abs(x2 - x1) * 0.1; return { d: `M${x1} ${y1}C${x1} ${up} ${x2} ${up} ${x2} ${y2}`, w: k }; }));
    };
    lay(); const watch = new ResizeObserver(lay); watch.observe(el); document.fonts.ready.then(lay);
    return () => watch.disconnect();
  }, [at, sees]);
  return (
    <section className="attention wrap" data-form="1">
      <div className="col">
        <h2>What I pay attention to</h2>
        <p className="lead">Language models read by working out which words matter to each other. Pick a bright word to read me the same way.</p>
        <p className="sentence" ref={box}>
          <svg aria-hidden="true">{arcs.map((a) => <path key={at + a.d} d={a.d} pathLength={1} style={{ strokeWidth: 0.75 + a.w * 2.25, opacity: 0.3 + a.w * 0.7 }} />)}</svg>
          {sentence.map((w, i) => {
            const k = sees[w] ?? 0, style = k ? { color: `color-mix(in oklab, var(--color-warm) ${k * 100}%, var(--color-dim))` } : undefined;
            return <span key={i}>{heads[w] ? <button type="button" data-word={w} aria-pressed={w === at} onClick={() => set(w)} onPointerEnter={(e) => e.pointerType === 'mouse' && set(w)} style={w === at ? undefined : style}>{w}</button> : <span data-word={w} style={style}>{w}</span>}{' '}</span>;
          })}
        </p>
        <p className="note" aria-live="polite">{heads[at].note}</p>
      </div>
    </section>
  );
}

/** One project: its huge name, with the figure passing in front. `points` are shown on the Work page. */
export function Project({ p, full }: { p: Made; full?: boolean }) {
  return (
    <article id={p.title.toLowerCase().replaceAll(' ', '-')} className="project wrap" data-form={p.form} data-lamps={JSON.stringify(p.lamps)} style={{ '--lamp': `rgb(${p.lamps[0].map((c) => c * 255).join(' ')})`, '--n': p.title.length, '--w': Math.max(...p.title.split(' ').map((w) => w.length)) } as CSSProperties}>
      <h3>{p.title.split(' ').map((w, i) => <span key={w}>{i > 0 && ' '}<span className="nb">{w}</span></span>)}</h3>
      <div className="col">
        <p className="lead">{p.text}</p>
        {full && p.points && <ul className="points">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>}
        <p className="stack">{p.stack}</p>
        {(p.live || p.code) && <p className="actions">
          {p.live && <a className="btn solid" href={p.live} target="_blank" rel="noreferrer">{full ? `Open ${p.title}` : <>Live site<span className="sr-only"> of {p.title}</span></>}</a>}
          {p.code && <a className="btn" href={p.code} target="_blank" rel="noreferrer">Read the code<span className="sr-only"> for {p.title}</span></a>}
        </p>}
      </div>
    </article>
  );
}

export function Work() {
  return <section id="work"><h2 className="sr-only">Projects</h2>{projects.map((p) => <Project key={p.title} p={p} />)}</section>;
}

/** A career drawn as a git history: work on the main line, study on a branch that merges in. */
export function Experience() {
  return (
    <section id="experience" className="wrap" data-form="8">
      <h2><span className="dim">git log</span> <br />my career</h2>
      <ol className="log">
        {jobs.map((j, i) => (
          <li key={j.place} className={j.side ? 'side' : ''}>
            <div className="when">{j.when}{i === 0 && <span className="ref">HEAD</span>}</div>
            <div>
              <h3>{j.place}</h3>
              <p className="role">{j.role}</p>
              <ul>{j.points.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Tools() {
  const [reading, setReading] = useState(false);
  return (
    <section id="resume" className="wrap" data-form="9">
      <h2 className="sr-only">Tools and résumé</h2>
      <div className="imports">
        {tools.map(([names, from]) => <p key={from}><b>import</b> {'{ '}{names.map((n, i) => <span key={n}><i>{n}</i>{i < names.length - 1 && ', '}</span>)}{' }'} <b>from</b> <em>'{from}'</em></p>)}
        <p><b>export default</b> <i>résumé</i></p>
      </div>
      <div className="actions">
        <Theme theme={theme} mode="dark"><Button label="Read my résumé" variant="primary" size="lg" onClick={() => setReading(true)} /></Theme>
        <a className="btn" href={resumeDownload} download="SiddharthSoni_Resume.pdf">Download the PDF</a>
      </div>
      <Theme theme={theme} mode="dark"><ResumeViewer open={reading} onClose={() => setReading(false)} /></Theme>
    </section>
  );
}

/** Whatever is typed here becomes the text the head is printed in. */
export function Contact() {
  const [text, set] = useState('');
  const [said, say] = useState('Copy my email');
  const copy = () => navigator.clipboard.writeText(email).then(() => say('Copied'), () => say(email)).then(() => setTimeout(() => say('Copy my email'), 3000));
  return (
    <footer id="contact" className="contact wrap" data-form="0" data-big="">
      <div className="col">
        <h2>Put words in my head</h2>
        <label className="lead" htmlFor="message">Type a message and watch the head. Then send it to me.</label>
        <textarea id="message" rows={3} maxLength={600} value={text} placeholder="We’re building something, and…" onChange={(e) => { set(e.target.value); write(e.target.value); }} />
        <p className="actions"><a className="btn solid" href={`mailto:${email}${text.trim() ? `?body=${encodeURIComponent(text)}` : ''}`}>Send as email</a><button type="button" className="btn" onClick={copy} aria-live="polite">{said}</button></p>
      </div>
      <div className="foot">
        <p>{links.map(([k, href]) => <a key={k} href={href} target="_blank" rel="noreferrer me">{k}</a>)}</p>
        <p>Other sites: <a href="../work/">work</a><a href="../keyboard/">keyboard</a><a href="../lens/">lens</a><a href="../door/">door</a></p>
      </div>
    </footer>
  );
}
