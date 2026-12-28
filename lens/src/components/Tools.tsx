import { motion } from 'motion/react';
import { useState } from 'react';
import { tools } from '../content';
import { Rise } from './ui';

/** Two rows of four columns; in each row, the one under the pointer opens up. */
export function Tools() {
  const [open, set] = useState([0, 0]);
  return (
    <section className="px-gut pt-[20svh] pb-[10svh]">
      <h2 aria-label="Tools" className="huge pb-12 text-[clamp(52px,11vw,190px)]"><Rise text="Tools" onView /></h2>
      <div className="grid gap-3">
        {open.map((on, row) => (
          <div key={row} className="flex flex-col gap-3 xl:min-h-[480px] xl:flex-row">
            {tools.slice(row * 4, row * 4 + 4).map(([name, list], i) => (
              <motion.div key={name} onPointerEnter={() => set((o) => o.map((v, r) => (r === row ? i : v)))} animate={{ flexGrow: on === i ? 1.7 : 1 }} transition={{ type: 'spring', stiffness: 170, damping: 24 }}
                className={`flex min-w-0 basis-0 flex-col justify-between gap-8 rounded-[22px] p-6 transition-colors duration-300 max-xl:basis-auto ${on === i ? 'bg-bone text-night' : 'bg-[#1a1a1c]'}`}>
                <h3 className="big text-[27px]">{name}</h3>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[19px] leading-snug xl:flex-col">{list.map((t) => <li key={t}>{t}</li>)}</ul>
              </motion.div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
