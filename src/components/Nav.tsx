import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useState } from 'react';

/** Hides on the way down, returns on the way up. */
export function Nav() {
  const { scrollY } = useScroll();
  const [away, setAway] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => {
    const was = scrollY.getPrevious() ?? 0;
    if (Math.abs(y - was) > 2) setAway(y > was && y > 200);
  });
  return (
    <motion.header animate={{ y: away ? '-110%' : 0 }} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }} onFocus={() => setAway(false)}
      className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between px-gut mix-blend-difference text-white">
      <a href="#top" className="flex min-h-11 items-center font-semibold whitespace-nowrap">Siddharth Soni</a>
      <nav aria-label="Main" className="flex gap-3.5 text-[15px] sm:gap-9 sm:text-[17px]">
        {['Work', 'Experience', 'Resume', 'Contact'].map((n) => (
          <a key={n} href={`#${n.toLowerCase()}`} className={`group relative min-h-11 items-center ${n === 'Resume' ? 'hidden sm:flex' : 'flex'}`}>{n}
            <span className="absolute inset-x-0 bottom-2 h-px origin-right scale-x-0 bg-current transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100" /></a>
        ))}
      </nav>
    </motion.header>
  );
}
