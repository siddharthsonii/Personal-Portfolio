import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useRef } from 'react';
import { projects, type Project } from '../content';
import { Demo } from './Demos';
import { Magnet, Rise } from './ui';

/** Each card sticks, then shrinks back a little as the next one slides over it. */
function Card({ p, i, all }: { p: Project; i: number; all: MotionValue<number> }) {
  const n = projects.length;
  const scale = useTransform(all, [i / n, 1], [1, 1 - (n - 1 - i) * 0.03]);
  return (
    <div className="sticky top-0 flex h-svh min-h-[600px] items-center px-[clamp(10px,2vw,32px)]">
      <motion.article style={{ scale, top: `${i * 9 - 22}px` }} className="relative grid h-[90svh] min-h-[560px] md:h-[84svh] md:min-h-[540px] w-full origin-top grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[26px] bg-[#e9e6df] text-night shadow-[0_-18px_50px_#0007] md:grid-cols-[minmax(0,.82fr)_minmax(0,1fr)] md:grid-rows-1">
        <div className="flex flex-col justify-between gap-3 p-5 md:p-10">
          <h3 className="big text-[clamp(38px,5.6vw,92px)] text-balance">{p.title}</h3>
          <div>
            <p className="max-w-[34em] leading-[1.45] md:text-[18px]">{p.text}</p>
            <p className="mt-2 font-semibold max-md:text-[15px] md:mt-3">{p.stack}</p>
            {p.code && <div className="mt-4 flex gap-3 md:mt-5">
              {p.live && <Magnet href={p.live} label={`${p.title}, live site`}>Live site</Magnet>}
              <Magnet href={p.code} label={`${p.title}, code on GitHub`}>Code</Magnet></div>}
          </div>
        </div>
        <div className="m-3 mt-0 overflow-hidden rounded-[18px] bg-[#171719] text-bone md:mt-3 md:ml-0"><Demo name={p.demo} /></div>
      </motion.article>
    </div>
  );
}
export function Work() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section id="work">
      <h2 aria-label="Selected work" className="huge px-gut pb-4 text-[clamp(52px,11vw,190px)]"><Rise text="Selected work" onView /></h2>
      <p className="px-gut pb-2 text-mute">The panels are short illustrations of each project, with sample data.</p>
      <div ref={ref} className="relative">{projects.map((p, i) => <Card key={p.title} p={p} i={i} all={scrollYProgress} />)}</div>
    </section>
  );
}
