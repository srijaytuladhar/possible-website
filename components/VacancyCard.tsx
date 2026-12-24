import { Fragment, ReactNode } from "react";
import Link from "next/link";
import ShareButtons from "@/components/ShareButtons";
import { resolveApplyLink } from "@/lib/apply-link";
import { Vacancy, resolvePdfLink, vacancyPath } from "@/lib/vacancies";

const EMAIL_SPLIT_RE = /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/;
const LINK_CLASS = "text-primary-pink hover:underline break-words";

/** Turns email addresses in admin-entered text into mail links */
function linkEmails(text: string, jobTitle: string): ReactNode[] {
  // With one capturing group, split() puts the matches at the odd positions
  return text.split(EMAIL_SPLIT_RE).map((part, i) =>
    i % 2 ? (
      <a key={i} href={resolveApplyLink(part, jobTitle)?.href} className={LINK_CLASS}>{part}</a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  );
}

/** The admin's own wording, or the standard one built from the apply link; the deadline is never left out */
function applicationProcess(vacancy: Vacancy): ReactNode {
  const custom = vacancy.application_process?.trim();
  const deadline = vacancy.deadline?.trim();
  const link = resolveApplyLink(vacancy.link_url, vacancy.title);
  const email = link && (link.kind === "email" || link.kind === "mailto")
    ? decodeURIComponent(link.href.slice("mailto:".length).split("?")[0])
    : null;

  const applyLink = link && !email && (
    <a
      href={link.href}
      className={LINK_CLASS}
      {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      apply here
    </a>
  );

  let how: ReactNode = null;
  if (custom) {
    // A web form link would otherwise appear nowhere in the admin's text
    how = <>{linkEmails(custom, vacancy.title)}{applyLink && <> You can {applyLink}.</>}</>;
  } else if (email) {
    how = (
      <>
        If you are interested to apply for this position, please email your CV and Cover Letter to{" "}
        <a href={link!.href} className={LINK_CLASS}>{email}</a>.
      </>
    );
  } else if (applyLink) {
    how = <>If you are interested to apply for this position, please {applyLink}.</>;
  }

  const showDeadline = deadline && !custom?.includes(deadline);
  if (!how && !showDeadline) return null;

  return (
    <p className="whitespace-pre-line">
      {how}
      {showDeadline && <> Application deadline: {deadline}.</>}
    </p>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-[17px] font-normal uppercase text-primary-pink">{title}</h3>
      {children}
    </section>
  );
}

function Fact({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <p>
      <span className="underline underline-offset-2">{label}:</span> {value}
    </p>
  );
}

/**
 * One vacancy announcement. A PDF holds the full job description, so the requirements are only
 * shown here when there is no PDF.
 */
export default function VacancyCard({ vacancy, standalone = false }: { vacancy: Vacancy; standalone?: boolean }) {
  const pdfHref = resolvePdfLink(vacancy.pdf_url);
  const Heading = standalone ? "h1" : "h2";
  const process = applicationProcess(vacancy);
  // Admins may type their own numbers or bullets; the list adds numbers itself
  const responsibilities = (vacancy.responsibilities ?? "")
    .split("\n")
    .map((line) => line.replace(/^\s*(?:[-*•]|\d{1,2}[.)])\s+/, "").trim())
    .filter(Boolean);

  return (
    <article className="space-y-6 text-[15px] leading-relaxed font-light text-zinc-800">
      <Heading className="text-center text-2xl sm:text-4xl font-extralight uppercase text-zinc-950">
        {standalone ? vacancy.title : <Link href={vacancyPath(vacancy)} className="hover:underline">{vacancy.title}</Link>}
      </Heading>

      <Section title="Position Description">
        <p className="whitespace-pre-line">{vacancy.description}</p>
        <Fact label="Reports to" value={vacancy.reports_to} />
        <Fact label="Location" value={vacancy.location} />
        <Fact label="Works closely with" value={vacancy.works_with} />
      </Section>

      {responsibilities.length > 0 && (
        <Section title="Areas of Responsibility">
          <ol className="list-decimal space-y-1 pl-5 marker:text-primary-pink">
            {responsibilities.map((item, i) => (
              <li key={i} className="pl-1">{item}</li>
            ))}
          </ol>
        </Section>
      )}

      {!pdfHref && vacancy.requirements && (
        <Section title="Requirements">
          <p className="whitespace-pre-line">{vacancy.requirements}</p>
        </Section>
      )}

      {process && <Section title="Application Process">{process}</Section>}

      {pdfHref && (
        <div className="flex justify-center pt-4">
          <a
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-primary-pink px-10 py-5 text-center text-[15px] font-normal uppercase tracking-wide text-white hover:bg-primary-pink/90 transition-colors"
          >
            Read the full job description here
          </a>
        </div>
      )}

      <div className="flex justify-center pt-2">
        <ShareButtons path={vacancyPath(vacancy)} title={vacancy.title} />
      </div>
    </article>
  );
}
