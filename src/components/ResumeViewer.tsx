import { Button } from '@astryxdesign/core/Button';
import { Dialog } from '@astryxdesign/core/Dialog';
import { useEffect, useState } from 'react';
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
  const [pages, setPages] = useState<Page[]>([]);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    if (!open) return;
    let gone = false;
    setBad(false);
    pagesOnce().then((p) => { if (!gone) setPages(p); }, () => { if (!gone) setBad(true); });
    return () => { gone = true; };
  }, [open]);
  return (
    <Dialog isOpen={open} onOpenChange={(v) => { if (!v) onClose(); }} variant="fullscreen" padding={0} aria-label="Résumé">
      <div className="viewer" data-paint="aubergine">
        <div className="viewer-bar">
          <h2>Résumé</h2>
          <a className="btn" href={resumeDownload} download="SiddharthSoni_Resume.pdf">Download</a>
          <Button label="Close" variant="primary" size="lg" onClick={onClose} />
        </div>
        <div tabIndex={0} role="region" aria-label="Résumé pages" className="viewer-pages">
          {bad ? <p role="alert">The résumé couldn’t be shown here. You can still get it with Download.</p>
            : pages.length === 0 ? <p role="status">Opening the résumé…</p>
            : pages.map((p, i) => (
              <div key={p.src} className="viewer-page" style={{ aspectRatio: p.ratio }}>
                <img src={p.src} alt="" />
                <p className="sr-only">{`Page ${i + 1}. ${p.text}`}</p>
                {p.links.map((l, k) => <a key={k} href={l.href} target="_blank" rel="noreferrer" aria-label={l.href.replace(/^(mailto|tel):/, '')} style={{ left: `${l.left}%`, top: `${l.top}%`, width: `${l.width}%`, height: `${l.height}%` }} />)}
              </div>))}
        </div>
      </div>
    </Dialog>
  );
}
