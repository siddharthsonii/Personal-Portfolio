import { tools } from '../content';
import { Rise } from './ui';

/** Each group is a row of keys, led by a lit one. */
export function Tools() {
  return (
    <section id="tools" className="px-gut pt-[20svh]">
      <h2 aria-label="Keys I press most" className="huge pb-[7svh] text-[clamp(50px,10vw,172px)]"><span className="flex flex-wrap gap-x-[.22em]"><Rise text="Keys I" onView /><Rise text="press most" onView delay={0.15} /></span></h2>
      <div className="rounded-[28px] border border-white/12 bg-[radial-gradient(70%_90%_at_50%_100%,#c9ff3b1a,transparent)_#0d0d0f] p-4 md:p-7">
        {tools.map(([name, list]) => (
          <div key={name} className="flex flex-wrap gap-2 py-2 md:gap-2.5">
            <h3 className="cap lit text-[17px] font-semibold md:min-w-[128px]"><span>{name}</span></h3>
            <ul className="contents">{list.map((t) => <li key={t} className="cap grow text-[16px] sm:grow-0 xl:grow"><span>{t}</span></li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
