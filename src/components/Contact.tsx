import { useState } from 'react';
import { email, links } from '../content';
import { Rise } from './ui';

export function Contact() {
  const [msg, set] = useState('Copy email');
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); set('Copied'); } catch { set('Select the address to copy'); }
    setTimeout(() => set('Copy email'), 2500);
  };
  return (
    <section id="contact" className="flex min-h-svh flex-col justify-end px-gut pt-[46svh] pb-7">
      <h2 aria-label="Let’s talk" className="huge text-[clamp(68px,19vw,340px)]"><Rise text="Let’s talk" onView /></h2>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a href={`mailto:${email}`} className="text-[clamp(20px,2.6vw,38px)] font-medium underline decoration-1 underline-offset-8 [overflow-wrap:anywhere] hover:text-ring">{email}</a>
        <button type="button" onClick={copy} className="min-h-11 rounded-full border px-5 font-medium transition-colors hover:bg-bone hover:text-night">{msg}</button>
      </div>
      <footer className="mt-12 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 border-t border-white/20 pt-4">
        <ul className="flex flex-wrap gap-x-6">{links.map(([n, h]) => <li key={n}><a href={h} className="flex min-h-11 items-center underline-offset-4 hover:underline">{n}</a></li>)}</ul>
        <p className="text-mute">From Jhansi, based in Bengaluru. Usually travelling or taking photos when I’m not coding.</p>
      </footer>
    </section>
  );
}
