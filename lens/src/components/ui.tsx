import { motion, useMotionValue, useSpring } from 'motion/react';
import type { PointerEvent, ReactNode } from 'react';

const ease = [0.2, 0.8, 0.2, 1] as const;

/** Letters rise out of a mask, one after another. */
export function Rise({ text, delay = 0, onView = false }: { text: string; delay?: number; onView?: boolean }) {
  const go = onView ? { whileInView: { y: 0 }, viewport: { once: true, margin: '0px 0px -8% 0px' } } : { animate: { y: 0 } };
  return (
    <span className="inline-flex overflow-hidden pt-[.06em] pb-[.2em] -mb-[.2em] pr-[.06em] whitespace-pre" aria-hidden="true">
      {[...text].map((c, i) => (
        <motion.span key={i} className="inline-block" initial={{ y: '115%' }} {...go} transition={{ duration: 1.1, ease, delay: delay + i * 0.035 }}>{c}</motion.span>
      ))}
    </span>
  );
}

/** A link that leans towards the pointer. */
export function Magnet({ href, children, solid, label }: { href: string; children: ReactNode; solid?: boolean; label?: string }) {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.3);
    y.set((e.clientY - r.top - r.height / 2) * 0.35);
  };
  const look = solid ? 'bg-bone text-night border-bone hover:bg-ring hover:border-ring' : 'border-current hover:bg-bone hover:text-night hover:border-bone';
  return (
    <motion.a href={href} aria-label={label} style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}
      className={`inline-flex min-h-12 items-center rounded-full border px-6 font-medium transition-colors duration-200 ${look}`}>{children}</motion.a>
  );
}
