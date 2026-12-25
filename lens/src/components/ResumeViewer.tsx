import { useEffect, useRef, useState } from 'react';
import { resume, resumeDownload } from '../content';

type Link = { href: string; left: number; top: number; width: number; height: number };
type Page = { src: string; ratio: number; text: string; links: Link[] };

/** Draws the PDF itself, because phones and iPads often show only page one of an embedded PDF. */
async function load(): Promise<Page[]> {
  const [pdf, worker] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')]);
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdf.getDocument({ url: new URL(resume, document.baseURI).href }).promise;
  const pages = await Promise.all(Array.from({ length: doc.numPages }, async (_, i) => {
    const page = await doc.getPage(i + 1), one = page.getViewport({ scale: 1 }), view = page.getViewport({ scale: 1800 / one.width });
    const canvas = document.createElement('canvas'); canvas.width = view.width; canvas.height = view.height;
    const [, content, notes] = await Promise.all([page.render({ canvas, viewport: view }).promise, page.getTextContent(), page.getAnnotations()]);
    const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('blank page')))));
    const links = notes.filter((n) => n.subtype === 'Link' && /^(https?|mailto|tel):/.test(n.url ?? '')).map((n) => {
      const [x1, y1, x2, y2] = n.rect as number[], [ox, oy] = one.viewBox;
      return { href: n.url as string, left: ((x1 - ox) / one.width) * 100, top: (1 - (y2 - oy) / one.height) * 100, width: ((x2 - x1) / one.width) * 100, height: ((y2 - y1) / one.height) * 100 };
    });
    return { src: URL.createObjectURL(blob), ratio: one.width / one.height, text: content.items.map((t) => ('str' in t ? t.str : '')).join(' '), links };
  }));
  return pages;
}
let saved: Promise<Page[]> | null = null;
/** Loads once and keeps the result. A failed attempt can be tried again. */
const pagesOnce = () => (saved ??= load().catch((e) => { saved = null; throw e; }));

export function ResumeViewer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    const box = ref.current; if (!box || !open) return;
    let gone = false;
    box.showModal(); setBad(false); document.documentElement.style.overflow = 'hidden';
    pagesOnce().then((p) => { if (!gone) setPages(p); }, () => { if (!gone) setBad(true); });
    return () => { gone = true; document.documentElement.style.overflow = ''; box.close(); };
  }, [open]);
  return (
    <dialog ref={ref} aria-label="Resume" onCancel={(e) => { e.preventDefault(); onClose(); }} data-lenis-prevent
      className="viewer m-0 h-dvh max-h-none w-full max-w-none bg-night/97 text-bone">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-white/15 px-gut py-3">
          <p className="big text-[22px]">Resume</p>
          <div className="flex gap-2">
            <a href={resumeDownload} download="SiddharthSoni_Resume.pdf" className="inline-flex min-h-11 items-center rounded-full border px-5 font-medium transition-colors duration-200 border-bone hover:bg-bone hover:text-night">Download</a>
            <button type="button" autoFocus onClick={onClose} className="inline-flex min-h-11 items-center rounded-full border px-5 font-medium transition-colors duration-200 border-bone bg-bone text-night hover:border-ring hover:bg-ring">Close</button>
          </div>
        </div>
        <div tabIndex={0} aria-label="Resume pages" className="flex-1 overflow-y-auto overscroll-contain px-3 py-5 md:py-8" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          {bad ? <p role="alert" className="mx-auto max-w-[30em] pt-[20svh] text-center text-[19px]">The resume couldn’t be shown here. You can still get it with Download.</p>
            : pages.length === 0 ? <p role="status" className="pt-[20svh] text-center text-[19px] text-mute">Opening the resume…</p>
            : pages.map((p, i) => (
              <div key={p.src} className="relative mx-auto mb-4 w-full max-w-[920px] overflow-hidden rounded-md bg-white" style={{ aspectRatio: p.ratio }}>
                <img src={p.src} alt="" className="block h-full w-full" />
                <p className="sr-only">{`Page ${i + 1}. ${p.text}`}</p>
                {p.links.map((l, k) => <a key={k} href={l.href} target="_blank" rel="noreferrer" aria-label={l.href.replace(/^(mailto|tel):/, '')} className="absolute" style={{ left: `${l.left}%`, top: `${l.top}%`, width: `${l.width}%`, height: `${l.height}%` }} />)}
              </div>))}
        </div>
      </div>
    </dialog>
  );
}
