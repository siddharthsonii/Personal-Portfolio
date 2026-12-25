import { motion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';
import { jobs, study } from '../content';
import { Rise } from './ui';

export function Experience() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.6'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  return (
    <section id="experience" className="px-gut pt-[18svh]">
      <h2 aria-label="Experience" className="huge pb-12 text-[clamp(52px,11vw,190px)]"><Rise text="Experience" onView /></h2>
      <ol ref={ref} className="relative pl-7 md:pl-14">
        <span className="absolute inset-y-0 left-0 w-px bg-white/20" /><motion.span style={{ scaleY }} className="absolute inset-y-0 left-0 w-[3px] origin-top bg-ring" />
        {jobs.map((j) => (
          <li key={j.place} className="grid gap-x-10 gap-y-5 border-b border-white/15 py-10 first:pt-0 md:grid-cols-[1fr_1.1fr]">
            <div className="md:sticky md:top-24 md:self-start">
              <h3 className="big text-[clamp(32px,4.4vw,72px)]">{j.place}</h3>
              <p className="mt-3 text-[19px] font-semibold">{j.role}</p>
              <p className="text-mute">{j.when}, {j.where}</p>
            </div>
            <div>
              <p className="max-w-[34em] text-[clamp(20px,1.9vw,26px)] leading-snug">{j.text}</p>
              {j.points.length > 0 && <ul className="mt-5 max-w-[60ch]">{j.points.map((t, i) => (
                <motion.li key={t} initial={{ y: 18 }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.06, ease: [0.2, 0.8, 0.2, 1] }} className="flex gap-4 border-t border-white/15 py-3"><span className="mt-[.62em] size-1.5 flex-none rounded-full bg-ring" />{t}</motion.li>))}</ul>}
            </div>
          </li>
        ))}
        {study.map(([a, b]) => <li key={a} className="grid gap-x-10 border-b border-white/15 py-5 last:border-0 md:grid-cols-[1.1fr_1fr]"><span className="text-[19px] font-semibold">{a}</span><span className="text-mute">{b}</span></li>)}
      </ol>
    </section>
  );
}
