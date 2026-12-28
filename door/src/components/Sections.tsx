import { Drawer } from '@lucasmarkes/hairline/react';
import { Button } from '@astryxdesign/core/Button';
import { Theme } from '@astryxdesign/core/theme';
import { motion } from 'motion/react';
import { useState } from 'react';
import { built, email, jobs, links, projects, resumeDownload, rooms, tools, visitors, type Room } from '../content';
import { dusk } from '../theme';
import { Demo } from './Demos';
import { ResumeViewer } from './ResumeViewer';

export function Hero() {
  return (
    <header className="hero wrap" id="top">
      <nav aria-label="Main"><a href="#work">Work</a><a href="#experience">Experience</a><a href="#resume">Résumé</a><a href="#contact">Contact</a></nav>
      <div className="hero-copy">
        <h1>Siddharth <br />Soni</h1>
        <p>Full stack AI engineer in Bengaluru, building <span className="nb">sign-in</span> and access at Aquera Labs.</p>
        <p className="actions"><a className="btn solid" href="#work">See my work</a><a className="btn" href={`mailto:${email}`}>Email me</a></p>
      </div>
    </header>
  );
}

/** Pick a visitor, and the stars they can reach light up. */
export function Access() {
  const [n, set] = useState(0);
  const now = visitors[n];
  return (
    <section id="access" className="wrap">
      <h2>Who can open what</h2>
      <p className="lead">That question is my job. Pick someone, and see what lights up for them.</p>
      <div className="chart">
        <fieldset>
          <legend className="sr-only">Pick a visitor</legend>
          {visitors.map((v, i) => <label key={v.who}><input type="radio" name="visitor" checked={i === n} onChange={() => set(i)} /><span>{v.who}</span></label>)}
          <p aria-live="polite">{now.why}</p>
        </fieldset>
        <div className="stars">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {now.opens.map((r, i) => <motion.line key={n + r} x1="50" y1="47" x2={rooms[r][0]} y2={rooms[r][1]} vectorEffect="non-scaling-stroke" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.9, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] }} />)}
          </svg>
          <span className={`star me ${now.opens.length ? '' : 'out'}`} style={{ left: '50%', top: '47%' }} aria-hidden="true"><i /></span>
          <ul>{(Object.keys(rooms) as Room[]).map((r) => { const on = now.opens.includes(r); return (
            <li key={r} className={`star ${rooms[r][1] < 47 ? 'up' : ''} ${on ? 'on' : ''}`} style={{ left: `${rooms[r][0]}%`, top: `${rooms[r][1]}%` }}><i /><span>{r}</span><span className="sr-only">{on ? ', open' : ', closed'}</span></li>); })}</ul>
        </div>
      </div>
      <h3 className="built-head">What I’ve built for it at Aquera</h3>
      <dl className="built">{built.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  );
}

export function Work() {
  return (
    <section id="work" className="wrap">
      <h2>Six things I’ve made</h2>
      <div className="works">
        {projects.map((p) => (
          <article key={p.title}>
            <div className="window" data-light={p.demo}><div className="window-view"><Demo name={p.demo} /></div></div>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            <p className="stack">{p.stack}</p>
            {(p.live || p.code) && <p className="work-links">
              {p.live && <a href={p.live} target="_blank" rel="noreferrer">Live site<span className="sr-only"> of {p.title}</span></a>}
              {p.code && <a href={p.code} target="_blank" rel="noreferrer">Code<span className="sr-only"> for {p.title}</span></a>}
            </p>}
          </article>
        ))}
      </div>
    </section>
  );
}

export function Experience() {
  const [at, set] = useState(0);
  return (
    <section id="experience" className="wrap">
      <h2>Where I’ve worked</h2>
      <div className="years">
        <p className="year" aria-hidden="true"><motion.span key={at} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}>{jobs[at].year}</motion.span></p>
        <ol>
          {jobs.map((j, i) => (
            <motion.li key={j.place} data-year={j.year} className={i === at ? 'now' : ''} onViewportEnter={() => set(i)} viewport={{ margin: '-45% 0px -54% 0px' }}>
              <h3>{j.place}</h3>
              <p className="role">{j.role}</p>
              <p className="when">{j.when}</p>
              <ul>{j.points.map((t) => <li key={t}>{t}</li>)}</ul>
            </motion.li>
          ))}
        </ol>
      </div>
      <h2 className="tools-head">What I work with</h2>
      <dl className="tools">{tools.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  );
}

export function Resume() {
  const [reading, setReading] = useState(false);
  return (
    <section id="resume" className="wrap resume">
      <Drawer className="drawer" label="A line drawing of a cabinet whose drawers slide open under the pointer" />
      <div>
        <h2>My résumé, top drawer</h2>
        <div className="actions">
          <Theme theme={dusk} mode="dark"><Button label="Read it here" variant="primary" size="lg" onClick={() => setReading(true)} /></Theme>
          <a className="btn" href={resumeDownload} download="SiddharthSoni_Resume.pdf">Download the PDF</a>
        </div>
      </div>
      <Theme theme={dusk} mode="dark"><ResumeViewer open={reading} onClose={() => setReading(false)} /></Theme>
    </section>
  );
}

export function Contact() {
  const [said, say] = useState('Copy my email');
  const copy = () => navigator.clipboard.writeText(email).then(() => say('Copied'), () => say(email)).then(() => setTimeout(() => say('Copy my email'), 3000));
  return (
    <footer id="contact" className="wrap contact">
      <div>
        <h2>The door <br />is open</h2>
        <p className="lead">Tell me what you’re building. Away from the keyboard I’m usually travelling with a camera.</p>
        <p className="actions"><a className="btn solid" href={`mailto:${email}`}>Email me</a><button type="button" className="btn" onClick={copy} aria-live="polite">{said}</button></p>
      </div>
      <div className="foot">
        <p>{links.map(([k, href]) => <a key={k} href={href} target="_blank" rel="noreferrer me">{k}</a>)}</p>
        <p>Earlier sites: <a href="../keyboard/">keyboard</a><a href="../lens/">lens</a></p>
      </div>
    </footer>
  );
}
