import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { AiWork } from './components/AiWork';
import { Career } from './components/Career';
import { Closing } from './components/Closing';
import { Hero } from './components/Hero';
import { Nav } from './components/Nav';
import { Tools } from './components/Tools';
import { Work } from './components/Work';

export default function App() {
  const calm = useReducedMotion();
  return (
    <MotionConfig reducedMotion="user">
      {!calm && <ReactLenis root options={{ lerp: 0.11, anchors: true }} />}
      <Nav />
      <main className="overflow-x-clip">
        <Hero />
        <AiWork />
        <Work />
        <Career />
        <Tools />
        <Closing />
      </main>
    </MotionConfig>
  );
}
