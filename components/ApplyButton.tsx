import type { ReactNode } from "react";
import { resolveApplyLink } from "@/lib/apply-link";

/**
 * Apply button for vacancies. Renders a plain <a> (not next/link) so mailto:
 * and external URLs are never resolved relative to the current page.
 * Renders nothing when the admin left the link empty or entered something unusable.
 */
export default function ApplyButton({
  value,
  jobTitle,
  className,
  children,
}: {
  value?: string | null;
  jobTitle?: string;
  className?: string;
  children: ReactNode;
}) {
  const link = resolveApplyLink(value, jobTitle);
  if (!link) return null;

  return (
    <div className="pt-2">
      <a
        href={link.href}
        className={className}
        {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    </div>
  );
}
