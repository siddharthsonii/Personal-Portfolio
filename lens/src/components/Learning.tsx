import { motion, useInView, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { lessons } from '../content';
import { Rise } from './ui';

/** The Airtribe topics, joined by a line with a request travelling along it. */
export function Learning() {
  const ref = useRef<HTMLOListElement>(null);
  const seen = useInView(ref);
  const calm = useReducedMotion();
  const run = seen && !calm;
  const loop = { duration: 5, repeat: Infinity, ease: 'linear' } as const;
  return (
    <section id="learning" className="px-gut pt-[20svh]">
      <h2 aria-label="Learned at Airtribe" className="huge pb-6 text-[clamp(44px,9vw,156px)]"><span className="flex flex-wrap gap-x-[.24em]"><Rise text="Learned at" onView /><Rise text="Airtribe" onView delay={0.15} /></span></h2>
      <p className="max-w-[38em] pb-14 text-[clamp(18px,1.6vw,22px)] leading-snug">Backend Engineering Certification, Bengaluru, October 2023 to April 2024. I learned to follow a request all the way through a system, and practised each step on real-world projects.</p>
      <ol ref={ref} className="relative grid gap-9 max-md:pl-9 md:grid-cols-5 md:gap-6">
        <span className="absolute bg-white/25 max-md:inset-y-2 max-md:left-[7px] max-md:w-px md:inset-x-0 md:top-[7px] md:h-px" />
        {run && <>
          <motion.span aria-hidden="true" animate={{ left: ['0%', '100%'], opacity: [0, 1, 1, 0] }} transition={{ ...loop, opacity: { ...loop, times: [0, 0.05, 0.93, 1] } }} className="absolute top-[4px] hidden h-[7px] w-10 -translate-x-full rounded-full bg-ring md:block" />
          <motion.span aria-hidden="true" animate={{ top: ['0%', '100%'], opacity: [0, 1, 1, 0] }} transition={{ ...loop, opacity: { ...loop, times: [0, 0.05, 0.93, 1] } }} className="absolute left-[4px] h-10 w-[7px] -translate-y-full rounded-full bg-ring md:hidden" />
        </>}
        {lessons.map((l) => (
          <li key={l.name} className="relative md:pt-9">
            <span className="absolute size-[15px] rounded-full border-2 border-bone bg-night max-md:top-2 max-md:-left-9 md:top-0 md:left-0" />
            <h3 className="big text-[clamp(28px,2.7vw,42px)]">{l.name}</h3>
            <p className="mt-3 max-w-[26em] text-mute">{l.text}</p>
            <p className="mt-2 font-semibold">{l.with}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
