import { useState } from 'react';
import { projects, type Project } from '../content';
import { Demo } from './Demos';

function Door({ p }: { p: Project }) {
  const [open, set] = useState(false);
  const id = `door-${p.demo}`;
  return (
    <article className={`project ${open ? 'open' : ''}`}>
      <div className="project-door" onClick={() => set(!open)}>
        <div className="project-room" id={id}>{open && <Demo name={p.demo} />}</div>
        <div className="project-leaf" data-paint={p.paint} aria-hidden="true"><span>{p.title}</span><i /><b /></div>
      </div>
      <h3>{p.title}</h3>
      <p>{p.text}</p>
      <p className="stack">{p.stack}</p>
      <p className="project-links">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => set(!open)}>{open ? 'Close the door' : 'Open the door'}<span className="sr-only"> to {p.title}</span></button>
        {p.live && <a href={p.live} target="_blank" rel="noreferrer">Live site<span className="sr-only"> of {p.title}</span></a>}
        {p.code && <a href={p.code} target="_blank" rel="noreferrer">Code<span className="sr-only"> for {p.title}</span></a>}
      </p>
    </article>
  );
}
export function Projects() {
  return (
    <section id="projects" className="room" data-paint="pink">
      <h2>Six doors, <br />all unlocked</h2>
      <p className="lead">Each one opens onto a small animated sketch of the project.</p>
      <div className="projects">{projects.map((p) => <Door key={p.title} p={p} />)}</div>
    </section>
  );
}
