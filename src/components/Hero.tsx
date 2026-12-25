import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Component, lazy, Suspense, useRef, useState, type ReactNode } from 'react';
import { title } from '../content';
import { board } from '../keys';
import { Prompt } from './Prompt';
import { Rise } from './ui';

const KeyboardScene = lazy(async () => {
  // The key legends are drawn with the page font, so it has to be ready first.
  const [scene] = await Promise.all([import('./KeyboardScene'), document.fonts.load('600 60px "Schibsted Grotesk Variable"').catch(() => [])]);
  return scene;
});

/** If WebGL is missing or fails, the prompt still works without the keyboard. */
class Quiet extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const calm = !!useReducedMotion();
  const [live, setLive] = useState(true);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  useMotionValueEvent(p, 'change', (v) => { board.lift = Math.max(0, (v - 0.06) / 0.62); setLive(v < 1); });
  const opacity = useTransform(p, [0.12, 0.4], [1, 0]);
  const y = useTransform(p, [0.05, 0.45], ['0svh', '-12svh']);
  return (
    <section id="top" ref={ref} className={calm ? 'relative h-svh' : 'relative h-[175svh]'}>
      <div className="sticky top-0 h-svh min-h-[600px] overflow-hidden" onPointerMove={(e) => { board.x = (e.clientX / innerWidth) * 2 - 1; board.y = 1 - (e.clientY / innerHeight) * 2; }}>
        <div className="absolute inset-0"><Quiet><Suspense fallback={null}><KeyboardScene live={live} calm={calm} /></Suspense></Quiet></div>
        <motion.div style={{ opacity, y }} className="pointer-events-none relative flex h-full flex-col items-center px-gut pt-[clamp(76px,11svh,120px)]">
          <h1 aria-label="Siddharth Soni" className="huge text-center text-[min(13.6vw,23svh)]"><Rise text="Siddharth Soni" delay={0.1} /></h1>
          <h2 className="big mt-[1.4svh] text-[clamp(22px,2.5vw,38px)] text-mute">{title}</h2>
          <Prompt />
        </motion.div>
      </div>
    </section>
  );
}
