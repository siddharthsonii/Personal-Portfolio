import { useState } from 'react';
import { built, rooms, visitors } from '../content';

export function Access() {
  const [n, set] = useState(0);
  const now = visitors[n];
  return (
    <section id="access" className="room" data-paint="bottle">
      <h2>Who’s at <br />the door?</h2>
      <div className="desk">
        <fieldset className="visitors">
          <legend className="sr-only">Pick a visitor to see which doors open</legend>
          {visitors.map((v, i) => (
            <label key={v.who} className="visitor"><input type="radio" name="visitor" checked={i === n} onChange={() => set(i)} /><span>{v.who}</span></label>
          ))}
        </fieldset>
        <div>
          <ul className="lobby">
            {rooms.map((r, i) => { const open = now.opens.includes(r); return (
              <li key={r} className={open ? 'open' : ''} style={{ '--i': i % 4 } as React.CSSProperties}>
                <span className="mini" aria-hidden="true"><span className="mini-leaf"><i /><i /><b /></span></span>
                <span className="mini-name">{r}</span><span className="mini-state">{open ? 'Open' : 'Shut'}</span>
              </li>); })}
          </ul>
          <p className="why" aria-live="polite">{now.why}</p>
        </div>
      </div>
      <p className="lead">That is a made-up company, but the problem is my job at Aquera. This is what I’ve built there.</p>
      <dl className="built">
        {built.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </section>
  );
}
