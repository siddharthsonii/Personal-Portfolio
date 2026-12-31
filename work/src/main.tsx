import { createRoot } from 'react-dom/client';
import { Figure } from '../../code/src/components/Figure';
import { Contact, Project } from '../../code/src/components/Sections';
import { projects } from '../../code/src/content';
import '../../code/src/index.css';

/* The live products, in the design of the home page. */
const live = projects.filter((p) => p.points);

function Hero() {
  return (
    <header className="hero wrap work-page" id="top" data-form="0" data-big="">
      <div className="stage">
        <nav aria-label="Main"><a href="../">Home</a><a href="../#experience">Experience</a><a href="../#resume">Résumé</a><a href="#contact">Contact</a></nav>
        <div className="hero-copy">
          <h1>Work</h1>
          <p className="lead">Three websites I built that you can open and use today.</p>
          <p className="actions">{live.map((p, i) => <a key={p.title} className={i ? 'btn' : 'btn solid'} href={`#${p.title.toLowerCase()}`}>{p.title}</a>)}</p>
        </div>
        <p className="caption">Siddharth Soni, full stack AI engineer</p>
      </div>
    </header>
  );
}
createRoot(document.getElementById('root')!).render(<><Figure /><Hero /><main>{live.map((p) => <Project key={p.title} p={p} full />)}</main><Contact /></>);
