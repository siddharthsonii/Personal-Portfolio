import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

/** The wall between two rooms. Scrolling opens its door and walks through. */
export function Doorway({ from, to, leaf, left, right }: { from: string; to: string; leaf: string; left: string; right: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const swing = useTransform(p, [0, 0.6], [14, 106]);
  const near = useTransform(p, [0.3, 0.97], [1, 9], { ease: (t) => t * t * t });
  return (
    <div ref={ref} className={`doorway ${calm ? 'calm' : ''}`} data-paint={from}>
      <div className="doorway-view">
        <motion.div className="doorway-wall" style={calm ? undefined : { scale: near }}>
          <p className="wall-word left">{left}</p>
          <div className="opening" data-paint={to} aria-hidden="true">
            <motion.div className="leaf" data-paint={leaf} style={{ rotateY: calm ? 62 : swing }}><i /><i /><b /></motion.div>
          </div>
          <p className="wall-word right">{right}</p>
        </motion.div>
      </div>
    </div>
  );
}
