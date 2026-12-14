"use client";

import { useState, ReactNode } from "react";
import Link from "next/link";
import type { SolutionSection } from "@/lib/solutions";

const textClass = "text-zinc-700 leading-relaxed font-light text-[16px]";

const linkClass =
  "text-secondary-blue font-medium underline decoration-secondary-blue/40 underline-offset-2 rounded-sm bg-secondary-blue/10 px-0.5 hover:bg-secondary-blue/20 hover:decoration-secondary-blue transition-colors";

/** Plain-text link: [words](https://...) or [words](/internal-page) */
function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  if (/^https?:\/\//i.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={linkClass}>
      {children}
    </Link>
  );
}

// **bold**, or [text](url) where the url may contain one level of (parentheses)
const INLINE_RE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(((?:[^\s()]|\([^\s()]*\))+)\)/g;

/** Recursive, so bold can wrap a link ("**[words](url):**") and a link label can contain bold. */
function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;

  for (const m of text.matchAll(INLINE_RE)) {
    const [match, bold, label, href] = m;
    if (m.index > last) nodes.push(text.slice(last, m.index));
    nodes.push(
      bold !== undefined ? (
        <strong key={m.index}>{renderInline(bold)}</strong>
      ) : (
        <InlineLink key={m.index} href={href}>
          {renderInline(label)}
        </InlineLink>
      )
    );
    last = m.index + match.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/** Turns the plain text typed in the admin portal into paragraphs and lists. */
function RichText({ text }: { text: string }) {
  const blocks: { type: "p" | "ul" | "ol"; lines: string[] }[] = [];
  let startNew = true;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      startNew = true;
      continue;
    }
    const bullet = line.match(/^[-•*]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    const type = bullet ? "ul" : numbered ? "ol" : "p";
    const content = (bullet ?? numbered)?.[1] ?? line;
    const last = blocks[blocks.length - 1];
    if (!startNew && last && last.type === type) last.lines.push(content);
    else blocks.push({ type, lines: [content] });
    startNew = false;
  }

  return (
    <>
      {blocks.map((block, i) => {
        if (block.type === "p") {
          return (
            <p key={i} className={textClass}>
              {renderInline(block.lines.join(" "))}
            </p>
          );
        }
        const List = block.type;
        return (
          <List key={i} className={`${block.type === "ul" ? "list-disc" : "list-decimal"} pl-5 space-y-1.5 ${textClass}`}>
            {block.lines.map((item, j) => (
              <li key={j}>{renderInline(item)}</li>
            ))}
          </List>
        );
      })}
    </>
  );
}

export default function SolutionSections({ sections }: { sections: SolutionSection[] }) {
  return (
    <>
      {sections
        .filter((s) => s.body?.trim())
        .map((section, i) => (
          <div key={i} className={`space-y-2 ${i > 0 ? "pt-2" : ""}`}>
            {section.heading && (
              <strong className="font-semibold text-zinc-950 block text-[17px]">{section.heading}:</strong>
            )}
            <RichText text={section.body} />
          </div>
        ))}
    </>
  );
}

function ShareButton({ title, colorClass }: { title: string; colorClass: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareData = { title, text: title, url: window.location.href };
    if (navigator.share && navigator.canShare?.(shareData)) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled share
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(shareData.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link", err);
    }
  };

  return (
    <button type="button" onClick={handleShare} className={`gap-1.5 cursor-pointer ${colorClass}`} aria-label="Share">
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d={
            copied
              ? "M5 13l4 4L19 7"
              : "M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
          }
        />
      </svg>
      <span>{copied ? "Copied!" : "Share"}</span>
    </button>
  );
}

/** The "Fund ..." and "Share" pills under a project. */
export function SolutionActions({
  title,
  label,
  url,
  color,
}: {
  title: string;
  label: string;
  url?: string | null;
  color: "pink" | "blue";
}) {
  const pill = `inline-flex items-center justify-center px-4 py-1.5 rounded-full text-white text-xs font-semibold transition-all active:scale-95 shadow-2xs ${
    color === "blue" ? "bg-secondary-blue hover:bg-secondary-blue/90" : "bg-primary-pink hover:bg-primary-pink/90"
  }`;
  const href = url?.trim() || "/donate";

  return (
    <div className="pt-3 flex items-center gap-3 flex-wrap">
      {/^https?:\/\//i.test(href) ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={pill}>
          {label}
        </a>
      ) : (
        <Link href={href.startsWith("/") ? href : "/donate"} className={pill}>
          {label}
        </Link>
      )}
      <ShareButton title={title} colorClass={pill} />
    </div>
  );
}
