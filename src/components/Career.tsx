import { motion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';
import { commits, type Commit } from '../content';
import { Rise } from './ui';

const node = 'absolute size-[19px] rounded-full border-[3px] bg-night';

/** One entry on the graph. Side entries leave the main line below and merge back above. */
function Entry({ c }: { c: Commit }) {
  return (
    <li className="relative pb-[clamp(52px,9svh,96px)] pl-[74px] last:pb-0 md:pl-[150px]">
      {c.side ? <>
        <svg aria-hidden="true" viewBox="0 0 40 60" className="absolute top-[-44px] left-[8px] h-[60px] w-[40px] fill-none stroke-mute stroke-[3] md:left-[8px]"><path d="M1.5 0C1.5 34 38.5 26 38.5 60" /></svg>
        <span className="absolute top-[16px] bottom-[42px] left-[45px] w-[3px] bg-mute" />
        <svg aria-hidden="true" viewBox="0 0 40 60" className="absolute bottom-[-18px] left-[8px] h-[60px] w-[40px] fill-none stroke-mute stroke-[3]"><path d="M38.5 0C38.5 34 1.5 26 1.5 60" /></svg>
        <span className={`${node} top-[14px] left-[37px] border-bone`} />
      </> : <motion.span initial={{ scale: 0.4 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 300, damping: 14 }} className={`${node} top-[14px] left-0 border-ring ${c.head ? '!bg-ring shadow-[0_0_30px_#c9ff3b88]' : ''}`} />}
      <div className="grid gap-x-12 gap-y-4 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <h3 className="big text-[clamp(32px,4.6vw,74px)]">{c.place}</h3>
          <p className="mt-3 text-[19px] font-semibold">{c.role}</p>
          <p className="text-mute">{c.when}</p>
          {(c.side || c.head) && <p className={`mt-3 inline-block rounded-lg px-3 py-1 font-mono text-[14px] ${c.head ? 'bg-ring text-night' : 'bg-white/10'}`}>{c.head ? 'HEAD' : c.side}</p>}
        </div>
        <div><p className="max-w-[34em] text-[clamp(19px,1.7vw,24px)] leading-snug">{c.text}</p>
          {c.points && <ul className="mt-4 max-w-[60ch]">{c.points.map((t) => <li key={t} className="flex gap-3 py-1.5 text-[#cfcfca]"><span aria-hidden="true" className="font-mono text-ring">+</span>{t}</li>)}</ul>}</div>
      </div>
    </li>
  );
}
export function Career() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.6', 'end 0.7'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  return (
    <section id="career" className="px-gut pt-[20svh]">
      <h2 aria-label="Commit history" className="huge pb-[8svh] text-[clamp(50px,10vw,172px)]"><Rise text="Commit history" onView /></h2>
      <div className="relative">
        <span className="absolute top-5 bottom-24 left-[8px] w-[3px] bg-white/20" /><motion.span style={{ scaleY }} className="absolute top-5 bottom-24 left-[8px] w-[3px] origin-top bg-ring" />
        <ol ref={ref} className="relative">{commits.map((c) => <Entry key={c.place} c={c} />)}</ol>
      </div>
    </section>
  );
}
