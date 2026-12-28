import { MotionConfig } from 'motion/react';
import { Access } from './components/Access';
import { Building } from './components/Building';
import { Contact } from './components/Contact';
import { Doorway } from './components/Doorway';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { Records } from './components/Records';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Hero />
      <main>
        <Doorway from="marigold" to="bottle" leaf="vermilion" left="Mind" right="the step" />
        <Access />
        <Doorway from="bottle" to="pink" leaf="marigold" left="My own" right="work" />
        <Projects />
        <Building />
        <Records />
      </main>
      <Contact />
    </MotionConfig>
  );
}
