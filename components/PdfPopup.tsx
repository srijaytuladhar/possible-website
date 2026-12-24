"use client";

import { MouseEvent, ReactNode, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";

/**
 * A link to a PDF that opens it in a popup over the page. It stays an ordinary new-tab link where a
 * popup would not work: other sites often refuse to be framed, and some phone browsers cannot show a
 * PDF inside a page.
 */
export default function PdfPopup({ href, title, className, children }: { href: string; title: string; className?: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = (event: MouseEvent) => {
    // Let ctrl/cmd-click and friends open a tab as usual
    if (event.ctrlKey || event.metaKey || event.shiftKey || !href.startsWith("/") || navigator.pdfViewerEnabled === false) return;
    event.preventDefault();
    setOpen(true);
    dialog.current?.showModal();
  };

  return (
    <>
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={show}>
        {children}
      </a>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        // A click on the dimmed area around the popup lands on the dialog itself
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        aria-label={title}
        className="m-auto h-[90vh] w-[min(56rem,94vw)] max-h-none max-w-none overflow-hidden rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-zinc-900/70"
      >
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3">
              <p className="truncate text-sm font-semibold uppercase text-zinc-900">{title}</p>
              <div className="flex shrink-0 items-center gap-3">
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary-pink hover:underline">
                  <ExternalLink className="h-4 w-4" />
                  Open in new tab
                </a>
                <button type="button" onClick={() => dialog.current?.close()} className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 cursor-pointer" aria-label="Close">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe src={href} title={title} className="w-full flex-1" />
          </div>
        )}
      </dialog>
    </>
  );
}
