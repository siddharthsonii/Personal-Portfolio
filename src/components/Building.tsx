import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import { floors } from '../content';

/** Career as a building. The lift comes down the shaft as you scroll. */
export function Building() {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const [at, set] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start center', 'end center'] });
  const smooth = useSpring(p, { stiffness: 140, damping: 28 });
  const y = useTransform(calm ? p : smooth, (v) => {
    const box = ref.current; if (!box) return 0;
    return v * (box.offsetHeight - 132);
  });
  return (
    <section id="experience" className="room" data-paint="turquoise">
      <h2>Take the lift down <br />to 2017</h2>
      <div className="building" ref={ref}>
        <div className="shaft" aria-hidden="true"><motion.div className="lift" style={{ y }}><i /><i /></motion.div></div>
        <ol className="floors">
          {floors.map((f, i) => (
            <motion.li key={f.place} className={i === at ? 'lit' : ''} onViewportEnter={() => set(i)} viewport={{ margin: '-50% 0px -50% 0px' }}>
              <h3>{f.place}</h3>
              <div className="floor-text"><p className="when">{f.when}</p><p className="role">{f.role}</p><ul>{f.points.map((t) => <li key={t}>{t}</li>)}</ul></div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
