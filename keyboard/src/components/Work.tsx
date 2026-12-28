import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { projects } from '../content';
import { Demo } from './Demos';
import { Magnet, Rise } from './ui';

/** On wide screens the page scroll drives the row sideways. Elsewhere it is an ordinary swipeable row. */
export function Work() {
  const calm = useReducedMotion();
  const area = useRef<HTMLDivElement>(null), track = useRef<HTMLUListElement>(null);
  const [far, setFar] = useState(0);
  useEffect(() => {
    const wide = matchMedia('(min-width: 1024px) and (hover: hover)');
    const size = () => setFar(wide.matches && !calm && track.current ? Math.max(0, track.current.scrollWidth - document.documentElement.clientWidth) : 0);
    const watch = new ResizeObserver(size); watch.observe(document.body); wide.addEventListener('change', size); size();
    return () => { watch.disconnect(); wide.removeEventListener('change', size); };
  }, [calm]);
  const { scrollYProgress } = useScroll({ target: area, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (v) => -v * far);
  const show = (i: number) => { if (far && area.current) scrollTo({ top: area.current.getBoundingClientRect().top + scrollY + (far * i) / (projects.length - 1), behavior: 'auto' }); };
  return (
    <section id="work" className="pt-[16svh]">
      <div ref={area} style={{ height: far ? `calc(100svh + ${far}px)` : 'auto' }}>
        <div className={far ? 'sticky top-0 flex h-svh min-h-[620px] flex-col justify-center gap-[3svh] overflow-clip' : 'flex flex-col gap-8'}>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2 px-gut"><h2 aria-label="Built so far" className="huge text-[clamp(50px,8vw,132px)]"><Rise text="Built so far" onView /></h2><p className="pb-2 text-mute">Panels are illustrations with sample data.</p></div>
          <motion.ul ref={track} style={{ x }} tabIndex={far ? undefined : 0} aria-label="Projects" className={`flex w-max gap-4 px-gut ${far ? '' : '!w-full snap-x snap-mandatory scroll-px-gut overflow-x-auto pb-4 [scrollbar-width:none]'}`}>
            {projects.map((p, i) => (
              <li key={p.title} onFocus={() => show(i)} className="flex w-[min(84vw,900px)] flex-none snap-start flex-col overflow-hidden rounded-[24px] border border-white/12 bg-[#121214] lg:h-[min(66svh,620px)] lg:w-[min(66vw,980px)] lg:flex-row">
                <div className="h-[470px] bg-[radial-gradient(80%_60%_at_20%_0%,#ffffff12,transparent)_#0d0d0f] lg:h-full lg:flex-[1.25]"><Demo name={p.demo} /></div>
                <div className="flex flex-1 flex-col justify-between gap-6 p-6 md:p-8">
                  <h3 className="big text-[clamp(32px,3.5vw,56px)] text-balance">{p.title}</h3>
                  <div><p className="leading-snug">{p.text}</p><p className="mt-3 text-mute">{p.stack}</p>
                    {p.code && <div className="mt-5 flex flex-wrap gap-3">{p.live && <Magnet href={p.live} solid label={`${p.title}, live site`}>Live site</Magnet>}<Magnet href={p.code} label={`${p.title}, code on GitHub`}>Code</Magnet></div>}</div>
                </div>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
