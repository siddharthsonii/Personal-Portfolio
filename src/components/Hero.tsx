import { motion, useScroll, useTransform } from 'motion/react';
import { resume, title } from '../content';
import { fireShutter } from '../lens';
import { Magnet, Rise } from './ui';

export function Hero() {
  const { scrollYProgress: p } = useScroll({ offset: ['start start', '100vh start'] });
  const left = useTransform(p, [0, 1], ['0%', '-38%']);
  const right = useTransform(p, [0, 1], ['0%', '38%']);
  const fade = useTransform(p, [0, 0.55], [1, 0]);
  return (
    <section id="top" className="relative flex h-svh min-h-[560px] flex-col justify-between px-gut pt-20 pb-7">
      <h1 aria-label="Siddharth Soni" className="huge contents">
        <motion.span style={{ x: left }} className="huge block text-[19.5vw] sm:text-[17.5vw]"><Rise text="Siddharth" delay={0.15} /></motion.span>
        <motion.span style={{ x: right }} className="huge absolute right-gut bottom-[41%] text-[19.5vw] sm:bottom-4 sm:text-[17.5vw]"><Rise text="Soni" delay={0.4} /></motion.span>
      </h1>
      <button type="button" onClick={fireShutter} aria-label="Press the shutter" className="absolute top-1/2 left-1/2 size-[min(46vh,60vw)] -translate-1/2 rounded-full" />
      <motion.div style={{ opacity: fade }} initial={{ y: 24 }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.7 }} className="relative max-w-[370px] sm:max-w-[min(370px,max(250px,29vw))]">
        <h2 className="big mb-3 text-[clamp(31px,3.2vw,56px)] whitespace-nowrap">{title}</h2>
        <p className="text-[18px] leading-[1.45]">Based in Bengaluru. I’ve spent over five years building web platforms and APIs, and now AI-assisted systems.</p>
        <div className="mt-6 flex flex-wrap gap-3"><Magnet href="#work" solid>See my work</Magnet><Magnet href={resume}>Resume</Magnet></div>
      </motion.div>
    </section>
  );
}
