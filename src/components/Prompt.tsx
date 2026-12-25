import { useInView, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { answers, noAnswer } from '../content';
import { board, fromCode, press, release } from '../keys';

/** Types sample questions by itself until a visitor takes over. Answers are written in content.ts. */
export function Prompt() {
  const calm = useReducedMotion();
  const box = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null);
  const seen = useInView(box);
  const [text, setText] = useState(calm ? answers[0].ask : '');
  const [reply, setReply] = useState(calm ? answers[0].say : '');
  const [mine, setMine] = useState(false);
  const run = useRef(0);
  const live = useRef({ text, mine }); live.current = { text, mine };

  const stream = useCallback((say: string) => {
    const id = ++run.current;
    if (calm) { setReply(say); return; }
    const words = say.split(' '); let i = 0; setReply('');
    const next = () => { if (id !== run.current) return; i++; setReply(words.slice(0, i).join(' ')); if (i < words.length) setTimeout(next, 45); };
    setTimeout(next, 260);
  }, [calm]);
  const send = useCallback((q: string) => { if (q.trim()) stream((answers.find((a) => a.match.test(q)) ?? { say: noAnswer }).say); }, [stream]);
  const takeOver = useCallback(() => { if (!live.current.mine) { setMine(true); run.current++; setText(''); setReply(''); return true; } return false; }, []);

  // The demo: type, press Enter, let the answer be read, move on.
  useEffect(() => {
    if (mine || calm || !seen) return;
    let stop = false; let n = 0;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await wait(1500);
      while (!stop) {
        const { ask, say } = answers[n++ % 5]; setText(''); setReply('');
        for (let i = 1; i <= ask.length && !stop; i++) { const c = ask[i - 1]; press(c === '?' ? '/' : c); setText(ask.slice(0, i)); await wait(62 + Math.random() * 60); }
        if (stop) return; await wait(320); press('enter', 170); stream(say); await wait(5200 + say.length * 12);
      }
    })();
    return () => { stop = true; };
  }, [mine, calm, seen, stream]);

  // Real keys move the 3D ones, and typing anywhere on the first screen starts a question.
  useEffect(() => {
    if (!seen) return;
    const down = (e: KeyboardEvent) => {
      const id = fromCode(e.code); if (id) press(id, 4000);
      const el = document.activeElement;
      if (e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey && (!el || el === document.body)) { takeOver(); field.current?.focus({ preventScroll: true }); }
    };
    const up = (e: KeyboardEvent) => { const id = fromCode(e.code); if (id) release(id); };
    const clear = () => board.held.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', clear);
    // Clicking a 3D key types it.
    board.typed = (id) => {
      const fresh = takeOver(), was = fresh ? '' : live.current.text;
      if (id === 'enter') send(was); else if (id === 'backspace') setText(was.slice(0, -1)); else if (id.length === 1) setText(was + id);
    };
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', clear); board.typed = null; };
  }, [seen, send, takeOver]);

  return (
    <div ref={box} className="pointer-events-auto mt-[2.6svh] w-full max-w-[660px] rounded-[20px] border border-white/15 bg-[#121214]/95 p-2 transition-colors focus-within:border-ring/70">
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2 pl-4 font-mono">
        <span aria-hidden="true" className="text-ring">&gt;</span>
        <label className="relative flex min-h-12 flex-1 items-center"><span className="sr-only">Ask about Siddharth</span>
          {!mine && <span aria-hidden="true" className="caret pointer-events-none absolute inset-0 flex items-center text-[16px] whitespace-pre">{text}</span>}
          <input ref={field} id="ask" value={mine ? text : ''} onFocus={takeOver} onChange={(e) => setText(e.target.value)} placeholder={mine ? 'Ask about my work' : ''} autoComplete="off" maxLength={90}
            className="w-full bg-transparent text-[16px] caret-ring !outline-none placeholder:text-mute" /></label>
        <button type="submit" className="cap lit !rounded-xl !p-1 !pb-2 font-sans font-semibold"><span className="!min-h-9 !rounded-lg !px-4">Ask</span></button>
      </form>
      <p aria-live={mine ? 'polite' : 'off'} className="min-h-[4.6em] px-4 pt-2 pb-2 leading-[1.45] sm:min-h-[3.1em]">{reply || <span className="text-mute">{mine ? 'Answers are ones I wrote in advance, not a live model.' : ''}</span>}</p>
    </div>
  );
}
