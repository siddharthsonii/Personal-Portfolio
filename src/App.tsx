import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { Contact } from './components/Contact';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { Learning } from './components/Learning';
import { Nav } from './components/Nav';
import { Resume } from './components/Resume';
import { Stage } from './components/Stage';
import { Statement } from './components/Statement';
import { Tools } from './components/Tools';
import { Work } from './components/Work';

export default function App() {
  const calm = useReducedMotion();
  return (
    <MotionConfig reducedMotion="user">
      {!calm && <ReactLenis root options={{ lerp: 0.11, anchors: true }} />}
      <Stage />
      <Nav />
      <main className="relative z-10 overflow-x-clip">
        <Hero />
        <Statement />
        <Work />
        <Experience />
        <Learning />
        <Tools />
        <Resume />
        <Contact />
      </main>
    </MotionConfig>
  );
}
