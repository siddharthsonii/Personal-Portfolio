import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { DemoName } from '../content';

/** Counts 0..steps-1 on a loop while on screen. Rests on `still` when motion is reduced. */
function useSteps(steps: number, ms: number, still: number) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.3 });
  const calm = useReducedMotion();
  const [n, set] = useState(still);
  useEffect(() => {
    if (!seen || calm) return;
    const id = setInterval(() => set((v) => (v + 1) % steps), ms);
    return () => clearInterval(id);
  }, [seen, calm, steps, ms]);
  return [ref, n] as const;
}
const spring = { type: 'spring', stiffness: 260, damping: 26 } as const;
const Panel = ({ children, r }: { children: ReactNode; r: React.Ref<HTMLDivElement> }) => (
  <div ref={r} aria-hidden="true" className="flex h-full flex-col justify-center gap-3 p-4 text-[15px] leading-snug md:p-[clamp(20px,3vw,52px)] md:text-[17px]">{children}</div>
);
const box = 'rounded-2xl bg-[#232326]';

function Identity() {
  const rows = [['Okta', 'Sign-in', 'asha.rao'], ['Entra ID', 'Groups', 'Engineering'], ['BambooHR', 'Role', 'Developer'], ['greytHR', 'Status', 'Active']];
  const access = ['Email', 'Source code', 'Payroll'];
  const [ref, n] = useSteps(9, 950, 5);
  const left = n > 6;
  return (
    <Panel r={ref}>
      <div className="hidden md:block"><span className="flex items-center gap-3"><span className="grid size-11 flex-none place-items-center rounded-full bg-bone font-semibold text-night">AR</span><span><b className="block">Asha Rao</b><span className="text-[14px] text-mute">One record, four systems</span></span></span></div>
      <div className={`${box} divide-y divide-white/10 px-4`}>{rows.map(([src, k, v], i) => { const on = n > i; const gone = left && i === 3; return (
        <div key={src} className="grid grid-cols-[5.6em_4.2em_minmax(0,1fr)] items-center gap-2 py-2 md:py-3"><motion.span animate={{ color: on ? '#f1efea' : '#6d6b66' }}>{src}</motion.span><span className="text-mute">{k}</span>
          <motion.span initial={false} animate={{ opacity: on ? 1 : 0, x: on ? 0 : -22 }} transition={spring} className={`truncate text-right ${gone ? 'text-ring' : ''}`}>{gone ? 'Left' : v}</motion.span></div>); })}</div>
      <span className="pt-1 text-mute">{n < 5 ? 'Matching records' : left ? 'Access removed everywhere' : 'Can access'}</span>
      <div className="flex flex-wrap gap-2">{access.map((a, i) => { const ok = n > 4 && !left; return <motion.span key={a} initial={false} animate={{ backgroundColor: ok ? '#f1efea' : '#232326', color: ok ? '#0c0c0d' : '#a5a29b' }} transition={{ duration: 0.35, delay: i * 0.09 }} className={`rounded-full px-4 py-2 ${left ? 'line-through' : ''}`}>{a}</motion.span>; })}</div>
    </Panel>
  );
}
function Recipes() {
  const all = [['Vegetable korma', ['Milk', 'Nuts']], ['Lentil soup', ['Celery']], ['Peanut noodles', ['Nuts', 'Gluten', 'Soy']], ['Baked fish', ['Fish']], ['Rice pudding', ['Milk']]] as const;
  const filters = ['Everyone', 'No nuts', 'No milk'];
  const [ref, n] = useSteps(3, 2300, 1);
  const bad = ['', 'Nuts', 'Milk'][n];
  return (
    <Panel r={ref}>
      <div className="flex flex-wrap gap-2">{filters.map((f, i) => <span key={f} className={`relative rounded-full px-4 py-2 ${i === n ? 'text-night' : 'text-mute'}`}>{i === n && <motion.span layoutId="diet" transition={spring} className="absolute inset-0 rounded-full bg-bone" />}<span className="relative">{f}</span></span>)}</div>
      {all.map(([name, tags]) => { const off = (tags as readonly string[]).includes(bad); return (
        <motion.div key={name} animate={{ opacity: off ? 0.38 : 1, x: off ? 14 : 0 }} transition={spring} className={`${box} flex items-center justify-between gap-3 px-4 py-3`}>
          <span className={off ? 'line-through' : ''}>{name}</span><span className="flex gap-1.5 text-[13px]">{tags.map((t) => <span key={t} className={`rounded-md px-2 py-1 transition-colors duration-300 ${t === bad ? 'bg-ring text-night' : 'bg-white/10'}`}>{t}</span>)}</span>
        </motion.div>); })}
    </Panel>
  );
}
function Codegen() {
  const files = ['package.json', 'src/App.jsx', 'src/Todo.jsx', 'src/styles.css'];
  const [ref, n] = useSteps(8, 850, 6);
  return (
    <Panel r={ref}>
      <div className={`${box} px-4 py-3`}><span className="text-mute">You: </span>Build me a to-do list in React</div>
      <div className="grid flex-1 grid-cols-2 gap-3 md:max-h-[330px]">
        <div className={`${box} flex flex-col gap-3 p-4 font-mono text-[13px] md:text-[14px]`}>{files.map((f, i) => <motion.span key={f} animate={{ opacity: n > i ? 1 : 0.15, x: n > i ? 0 : -6 }} className="flex justify-between gap-2"><span className="truncate">{f}</span><span className="text-ring">{n > i ? 'new' : ''}</span></motion.span>)}</div>
        <motion.div animate={{ opacity: n > 4 ? 1 : 0.12, scale: n > 4 ? 1 : 0.94 }} transition={spring} className="flex flex-col gap-3 rounded-2xl bg-bone p-4 text-night">
          <b className="text-[19px]">To do</b>{['Book tickets', 'Pack camera', 'Water plants'].map((t, i) => { const done = n > 5 + i; return <span key={t} className="flex items-center gap-2.5"><span className={`size-4 flex-none rounded border-2 border-night transition-colors ${done ? 'bg-night' : ''}`} /><span className={done ? 'line-through opacity-60' : ''}>{t}</span></span>; })}
        </motion.div>
      </div>
      <div className="text-mute">{n < 5 ? 'Writing files' : 'Running in your browser'}</div>
    </Panel>
  );
}
const Bubble = ({ me, children }: { me?: boolean; children: ReactNode }) => (
  <motion.div layout initial={{ opacity: 0, y: 18, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={spring}
    className={`max-w-[82%] rounded-3xl px-5 py-3 ${me ? 'self-end rounded-br-md bg-bone text-night' : 'self-start rounded-bl-md bg-[#2a2a2e]'}`}>{children}</motion.div>
);
const Dots = () => <span className="flex gap-1.5 py-1.5">{[0, 1, 2].map((i) => <motion.span key={i} animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.13 }} className="size-2 rounded-full bg-current" />)}</span>;
function Persona() {
  const [ref, n] = useSteps(6, 1300, 5);
  const who = n < 3 ? 0 : 1;
  return (
    <Panel r={ref}>
      <div className="flex gap-2">{['Storyteller', 'Straight to code'].map((f, i) => <span key={f} className={`relative rounded-full px-4 py-2 ${i === who ? 'text-night' : 'text-mute'}`}>{i === who && <motion.span layoutId="who" transition={spring} className="absolute inset-0 rounded-full bg-ring" />}<span className="relative">{f}</span></span>)}</div>
      <div className="flex min-h-[210px] flex-col gap-3 pt-2">
        <Bubble me>What is a closure?</Bubble>
        <AnimatePresence mode="popLayout">{n % 3 === 1 ? <Bubble key={'d' + who}><Dots /></Bubble> : n % 3 === 2 ? <Bubble key={'a' + who}>{who ? <code className="text-[14px] md:text-[15px]">const add = a =&gt; b =&gt; a + b<br />add(2)(3) // 5</code> : 'Think of a backpack. A function packs the variables around it and carries them wherever it goes.'}</Bubble> : null}</AnimatePresence>
      </div>
    </Panel>
  );
}
function Storage() {
  const files = [['jhansi-fort.jpg', 'Shared'], ['invoice.pdf', 'Private'], ['backup.zip', 'Private'], ['trip-video.mp4', 'Shared']];
  const [ref, n] = useSteps(6, 1000, 5);
  return (
    <Panel r={ref}>
      <div className="flex justify-between"><b>my-bucket</b><span className="text-mute">{Math.min(n, 4)} of 4 stored</span></div>
      {files.map(([f, who], i) => { const done = n > i; return (
        <div key={f} className={`${box} relative overflow-hidden px-4 py-4`}><motion.span initial={false} animate={{ scaleX: done || n === i ? 1 : 0 }} transition={{ duration: n === i ? 0.95 : 0.2, ease: 'easeInOut' }} className="absolute inset-0 origin-left bg-[#38383d]" />
          <span className="relative flex justify-between gap-3"><span className="truncate">{f}</span><span className={done ? 'text-bone' : 'text-mute'}>{done ? who : n === i ? 'Uploading' : 'Waiting'}</span></span></div>); })}
    </Panel>
  );
}
function Chat() {
  const [ref, n] = useSteps(7, 1000, 5);
  return (
    <Panel r={ref}>
      <div className="flex items-center gap-2.5"><motion.span animate={{ scale: [1, 1.35, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} className="size-2.5 rounded-full bg-ring" /><b>weekend-trip</b><span className="text-mute">3 online</span></div>
      <div className="flex min-h-[270px] flex-col justify-end gap-2.5"><AnimatePresence mode="popLayout">
        {n > 0 && <Bubble key="a">Hampi or Coorg?</Bubble>}
        {n > 1 && <Bubble key="b" me>Hampi. Better light for photos</Bubble>}
        {n === 3 && <Bubble key="t"><Dots /></Bubble>}
        {n > 3 && <Bubble key="c">Booking the bus now</Bubble>}
        {n > 4 && <Bubble key="d" me>On my way</Bubble>}
      </AnimatePresence></div>
    </Panel>
  );
}
function News() {
  const topics = ['Technology', 'Travel', 'Cricket'];
  const list = [['New runtime cuts cold starts', 'Night trains return to the hills', 'Young side wins the series'], ['Browsers agree on a new standard', 'Ten quiet towns for the monsoon', 'Spinners take the first day'], ['Chips get smaller again', 'A slow guide to the Konkan coast', 'Captain returns from injury']];
  const [ref, n] = useSteps(3, 2300, 0);
  return (
    <Panel r={ref}>
      <div className="flex flex-wrap gap-2">{topics.map((f, i) => <span key={f} className={`relative rounded-full px-4 py-2 ${i === n ? 'text-night' : 'text-mute'}`}>{i === n && <motion.span layoutId="topic" transition={spring} className="absolute inset-0 rounded-full bg-bone" />}<span className="relative">{f}</span></span>)}</div>
      {list.map((row, i) => <div key={i} className={`${box} relative h-[84px] overflow-hidden`}><AnimatePresence initial={false}>
        <motion.div key={n} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ ...spring, delay: i * 0.07 }} className="absolute inset-0 flex flex-col justify-center gap-0.5 px-4"><b className="font-medium">{row[n]}</b><span className="text-[14px] text-mute">Source {i + 1}</span></motion.div></AnimatePresence></div>)}
    </Panel>
  );
}
const demos: Record<DemoName, () => ReactNode> = { identity: Identity, recipes: Recipes, codegen: Codegen, persona: Persona, storage: Storage, chat: Chat, news: News };
export const Demo = ({ name }: { name: DemoName }) => { const D = demos[name]; return <D />; };
