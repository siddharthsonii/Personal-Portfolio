import { useState } from 'react';
import { email, links } from '../content';

export function Contact() {
  const [said, say] = useState('Copy the address');
  const copy = () => navigator.clipboard.writeText(email).then(() => say('Copied'), () => say('Select it above to copy')).then(() => setTimeout(() => say('Copy the address'), 2400));
  return (
    <footer id="contact" className="room contact" data-paint="vermilion">
      <h2><span lang="hi" className="hindi">अंदर आइए</span> <br />means come in</h2>
      <div className="contact-row">
        <div>
          <p className="lead">It’s what you’d hear at a door in Jhansi, where I grew up. I live in Bengaluru now, and I take photos and travel when I’m not at work. Write to me.</p>
          <p className="actions"><a className="btn solid" href={`mailto:${email}`}>Email me</a><button type="button" className="btn" onClick={copy} aria-live="polite">{said}</button></p>
        </div>
        <ul className="links">{links.map(([k, href]) => <li key={k}><a href={href} target="_blank" rel="noreferrer me">{k}</a></li>)}</ul>
      </div>
      <a className="address" href={`mailto:${email}`}>{email}</a>
      <p className="older">Earlier versions of this site: <a href="keyboard/">the keyboard</a> and <a href="lens/">the lens</a>. The door drawings run on <a href="https://github.com/lucasmarkes/hairline" target="_blank" rel="noreferrer">Hairline</a>.</p>
    </footer>
  );
}
