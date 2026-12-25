import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useRef } from 'react';

const text = 'The best part of a product is often the part you never see. The API that answers before you notice, the cache that takes the load, the message that lands the moment it’s sent. That’s the part I build.';
const words = text.split(' ');

function Word({ w, i, p }: { w: string; i: number; p: MotionValue<number> }) {
  const opacity = useTransform(p, [i / words.length, (i + 2) / words.length], [0.35, 1]);
  return <motion.span style={{ opacity }}>{w} </motion.span>;
}
export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.45'] });
  return (
    <section className="flex min-h-[130svh] items-center px-gut pt-[40svh] pb-[22svh]">
      <p ref={ref} className="big max-w-[17em] text-[clamp(32px,5.2vw,84px)] !leading-[1.06]">{words.map((w, i) => <Word key={i} w={w} i={i} p={scrollYProgress} />)}</p>
    </section>
  );
}
