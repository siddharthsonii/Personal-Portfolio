import { useReducedMotion } from 'motion/react';
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { lens } from '../lens';

const LensScene = lazy(() => import('./LensScene'));

/** If WebGL is missing or fails, the page simply carries on without the lens. */
class Quiet extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function Stage() {
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(true);
  const calm = !!useReducedMotion();
  useEffect(() => {
    const read = () => {
      const h = innerHeight, y = scrollY;
      const c = document.getElementById('contact');
      lens.hero = y / h;
      lens.contact = c ? clamp((h * 1.05 - c.getBoundingClientRect().top) / h) : 0;
      const show = Math.max(1 - clamp((lens.hero - 0.75) / 0.45), clamp(lens.contact * 2.2 - 0.4));
      if (box.current) { box.current.style.opacity = String(show); box.current.style.visibility = show ? 'visible' : 'hidden'; }
      setLive(show > 0);
    };
    const point = (e: PointerEvent) => { lens.x = (e.clientX / innerWidth) * 2 - 1; lens.y = 1 - (e.clientY / innerHeight) * 2; };
    read();
    addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); addEventListener('pointermove', point, { passive: true });
    return () => { removeEventListener('scroll', read); removeEventListener('resize', read); removeEventListener('pointermove', point); };
  }, []);
  return (
    <div ref={box} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh">
      <Quiet><Suspense fallback={null}><LensScene live={live} calm={calm} /></Suspense></Quiet>
    </div>
  );
}
