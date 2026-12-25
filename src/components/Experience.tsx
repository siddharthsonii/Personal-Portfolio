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
          <li key={j.place} className="group grid gap-x-10 gap-y-3 border-b border-white/15 py-9 first:pt-0 md:grid-cols-[1.1fr_1fr]">
            <h3 className="big text-[clamp(32px,4.4vw,72px)] transition-transform duration-500 ease-out md:group-hover:translate-x-4">{j.place}</h3>
            <div><p className="flex flex-wrap justify-between gap-x-6 text-[19px] font-semibold"><span>{j.role}</span><span className="font-normal text-mute">{j.when}</span></p><p className="mt-2 max-w-[56ch] text-mute">{j.text}</p>{j.points && <ul className="mt-4 max-w-[56ch] list-disc space-y-1.5 pl-5 marker:text-ring">{j.points.map((t) => <li key={t}>{t}</li>)}</ul>}</div>
          </li>
        ))}
        {study.map(([a, b]) => <li key={a} className="grid gap-x-10 border-b border-white/15 py-5 last:border-0 md:grid-cols-[1.1fr_1fr]"><span className="text-[19px] font-semibold">{a}</span><span className="text-mute">{b}</span></li>)}
      </ol>
    </section>
  );
}
