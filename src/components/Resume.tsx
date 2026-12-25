import { motion } from 'motion/react';
import { useState } from 'react';
import { resumeDownload, title } from '../content';
import { ResumeViewer } from './ResumeViewer';
import { Rise } from './ui';

const btn = 'inline-flex min-h-13 items-center rounded-full border border-night px-7 text-[18px] font-medium transition-colors duration-200';

export function Resume() {
  const [reading, setReading] = useState(false);
  return (
    <section id="resume" className="px-[clamp(10px,2vw,32px)] pt-[10svh]">
      <div className="grid overflow-hidden rounded-[26px] bg-bone text-night md:min-h-[460px] md:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col justify-between gap-12 p-6 md:p-12">
          <h2 aria-label="Resume" className="huge text-[clamp(60px,11vw,180px)]"><Rise text="Resume" onView /></h2>
          <div>
            <p className="max-w-[30em] text-[19px] leading-snug">The full story on two pages: every role, project and tool, as a PDF.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" aria-haspopup="dialog" onClick={() => setReading(true)} className={`${btn} bg-night text-bone hover:border-ring hover:bg-ring hover:text-night`}>View resume</button>
              <a href={resumeDownload} download="SiddharthSoni_Resume.pdf" className={`${btn} hover:bg-night hover:text-bone`}>Download PDF</a>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="relative min-h-[250px] overflow-hidden bg-ring">
          {[9, -4].map((r, i) => (
            <motion.div key={r} initial={{ y: 130, rotate: 0 }} whileInView={{ y: 0, rotate: r }} viewport={{ once: true, amount: 0.05 }} transition={{ type: 'spring', stiffness: 90, damping: 16, delay: i * 0.12 }}
              className="absolute top-[14%] left-1/2 -ml-[min(38%,165px)] flex aspect-[1/1.41] w-[min(76%,330px)] flex-col gap-2.5 rounded-md bg-white p-6 shadow-[0_14px_40px_#0004]">
              {i === 1 && <><b className="big text-[26px]">Siddharth Soni</b><span className="mb-3 text-[14px]">{title}</span></>}
              {[92, 100, 78, 0, 100, 88, 96, 62, 0, 94, 100, 70].map((w, k) => <span key={k} className="h-1.5 flex-none rounded bg-night/15" style={{ width: `${w}%` }} />)}
            </motion.div>
          ))}
        </div>
      </div>
      <ResumeViewer open={reading} onClose={() => setReading(false)} />
    </section>
  );
}
