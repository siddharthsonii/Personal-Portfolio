import { MotionConfig } from 'motion/react';
import { Access, Contact, Experience, Hero, Resume, Work } from './components/Sections';
import { Sky } from './components/Sky';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Sky />
      <Hero />
      <main><Access /><Work /><Experience /><Resume /></main>
      <Contact />
    </MotionConfig>
  );
}
