import { useEffect, useRef } from 'react';
import '../figure/kernel.js';

type Handle = { set: (v: number) => void; destroy: () => void };
type Spec = { means: string; range: number[]; tour: ([number, number] | null)[]; mount: (at: object, value: number) => Handle };
type Kernel = { inject: (d: Document) => void; mk: (tag: string, attrs: object, parent: Element) => SVGSVGElement; tour: (el: Element, stops: Spec['tour']) => { stop: () => void } };
const g = globalThis as unknown as { HL: Kernel; hairline: (s: Spec) => void };

/* A Hairline figure file ends by calling hairline(spec). Here that call hands the spec to React. */
let spec: Promise<Spec> | null = null;
const loadDoors = () => (spec ??= new Promise<Spec>((ok, no) => { g.hairline = ok; import('../figure/doors.js').catch(no); }));

/** The floor of doors. They open for the pointer, and for an unseen one until it arrives. */
export function Doors({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stage = ref.current!;
    let end = () => {}, gone = false;
    loadDoors().then((s) => {
      if (gone) return;
      g.HL.inject(document);
      const svg = g.HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
      const figure = s.mount({ stage, svg, read: document.createElement('span') }, s.range[1]);
      const lap = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : g.HL.tour(stage, s.tour);
      end = () => { lap?.stop(); figure.destroy(); svg.remove(); };
    }, () => {});
    return () => { gone = true; end(); };
  }, []);
  return <div ref={ref} data-hairline="doors" role="img" aria-label="A floor of sixteen doors that swing open as the pointer comes near" className={className} />;
}
