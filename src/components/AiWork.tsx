import { motion, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { aiWork } from '../content';
import { Rise } from './ui';

function Session({ run }: { run: [string, string][] }) {
  return (
    <div className="flex h-full flex-col gap-4 p-6 font-mono text-[14px] leading-relaxed md:p-9 md:text-[16px]">
      {run.map(([who, line], i) => (
        <motion.div key={line} initial={{ opacity: 0.12, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.42, duration: 0.35 }}
          className={who === 'you' ? 'self-end rounded-2xl rounded-br-md bg-bone px-5 py-3 font-sans text-[17px] text-night' : who === 'out' ? 'mt-1 border-t border-white/15 pt-5 font-sans text-[19px]' : 'flex gap-3 whitespace-pre-wrap text-mute'}>
          {who === 'tool' && <span className="text-ring">run</span>}{line}
        </motion.div>
      ))}
    </div>
  );
}
function Step({ i, set }: { i: number; set: (i: number) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const on = useInView(ref, { margin: '-48% 0px -48% 0px' });
  useEffect(() => { if (on) set(i); }, [on, i, set]);
  const { title, text, run } = aiWork[i];
  return (
    <li ref={ref} className="flex flex-col justify-center gap-5 md:min-h-[78svh]">
      <h3 className="big max-w-[12em] text-[clamp(32px,4vw,64px)] text-balance">{title}</h3>
      <p className="max-w-[32em] text-[19px] leading-snug text-mute">{text}</p>
      <div className="rounded-[22px] border border-white/12 bg-[#121214] md:hidden"><Session run={run} /></div>
    </li>
  );
}
export function AiWork() {
  const [n, set] = useState(0);
  return (
    <section id="ai" className="px-gut pt-[10svh]">
      <h2 aria-label="Where AI fits in" className="huge pb-[6svh] text-[clamp(50px,10vw,172px)]"><span className="flex flex-wrap gap-x-[.22em]"><Rise text="Where AI" onView /><Rise text="fits in" onView delay={0.2} /></span></h2>
      <div className="grid gap-x-16 md:grid-cols-2">
        <ol className="flex flex-col gap-20 md:gap-0">{aiWork.map((_, i) => <Step key={i} i={i} set={set} />)}</ol>
        <div className="hidden md:block"><div className="sticky top-[17svh] h-[66svh] min-h-[420px]">
          <div className="flex h-full flex-col justify-between overflow-hidden rounded-[24px] border border-white/12 bg-[radial-gradient(90%_70%_at_80%_100%,#c9ff3b1f,transparent)_#121214]">
            <Session key={n} run={aiWork[n].run} /><p className="px-9 pb-6 text-[14px] text-mute">Sample session</p></div>
        </div></div>
      </div>
    </section>
  );
}
