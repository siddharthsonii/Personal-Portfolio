import { Doors } from './Figure';

export function Hero() {
  return (
    <header className="room hero" data-paint="marigold">
      <nav aria-label="Main" className="nav">
        <a href="#top" className="nav-name">Siddharth Soni</a>
        <span className="nav-links"><a href="#projects">Projects</a><a href="#experience">Experience</a><a href="#resume">Résumé</a><a href="#contact">Contact</a></span>
      </nav>
      <div className="hero-body" id="top">
        <h1>I decide <br />who gets in</h1>
        <div className="hero-say">
          <p>I’m Siddharth Soni, a full stack AI engineer. At Aquera Labs I build sign-in and access for whole companies.</p>
          <p className="actions"><a className="btn solid" href="#access">Come in</a><a className="btn" href="#projects">See six projects</a></p>
        </div>
        <div className="hero-figure"><Doors /></div>
      </div>
    </header>
  );
}
