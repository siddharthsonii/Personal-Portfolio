import { useState } from 'react';
import { email, links, resumeDownload } from '../content';
import { ResumeViewer } from './ResumeViewer';
import { Rise } from './ui';

const key = 'cap !flex !rounded-[26px] !p-3 !pb-6 md:!p-4 md:!pb-8';
const face = '!justify-between !whitespace-normal !items-end !rounded-[18px] !p-6 min-h-[170px] md:min-h-[260px] md:!p-9 big text-left text-[clamp(32px,4.6vw,76px)]';

export function Closing() {
  const [msg, set] = useState('Copy email');
  const [reading, setReading] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); set('Copied'); } catch { set('Select the address to copy'); }
    setTimeout(() => set('Copy email'), 2500);
  };
  return (
    <>
      <section id="resume" className="px-gut pt-[20svh]">
        <h2 aria-label="Resume" className="huge pb-[5svh] text-[clamp(50px,10vw,172px)]"><Rise text="Resume" onView /></h2>
        <div className="grid gap-4 md:grid-cols-[1.35fr_1fr]">
          <button type="button" aria-haspopup="dialog" onClick={() => setReading(true)} className={`${key} lit`}><span className={face}>View resume<svg aria-hidden="true" viewBox="0 0 24 24" className="size-[.8em] flex-none fill-none stroke-current stroke-2"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" /></svg></span></button>
          <a href={resumeDownload} download="SiddharthSoni_Resume.pdf" className={key}><span className={face}>Download PDF<svg aria-hidden="true" viewBox="0 0 24 24" className="size-[.8em] flex-none fill-none stroke-current stroke-2"><path d="M12 4v13M6 11l6 6 6-6M5 21h14" /></svg></span></a>
        </div>
        <ResumeViewer open={reading} onClose={() => setReading(false)} />
      </section>
      <section id="contact" className="flex min-h-[92svh] flex-col justify-end px-gut pt-[22svh] pb-7">
        <h2 aria-label="Got a prompt for me?" className="huge text-[clamp(58px,14.4vw,260px)]"><span className="flex flex-wrap gap-x-[.2em]"><Rise text="Got a" onView /><Rise text="prompt" onView delay={0.1} /><Rise text="for me?" onView delay={0.2} /></span></h2>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href={`mailto:${email}`} className="caret font-mono text-[clamp(17px,2.4vw,34px)] [overflow-wrap:anywhere] hover:text-ring">{email}</a>
          <button type="button" onClick={copy} className="cap font-semibold"><span>{msg}</span></button>
        </div>
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 border-t border-white/20 pt-4">
          <ul className="flex flex-wrap gap-x-6">{links.map(([n, h]) => <li key={n}><a href={h} className="flex min-h-11 items-center underline-offset-4 hover:underline">{n}</a></li>)}</ul>
          <p className="text-mute">From Jhansi, based in Bengaluru. Usually travelling or taking photos when I’m not coding.</p>
        </footer>
      </section>
    </>
  );
}
