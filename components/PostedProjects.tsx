"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BUILT_IN_SOLUTIONS, SolutionRecord } from "@/lib/solutions";

// The overview page has its own wording for these, so only newer projects are listed
const KNOWN_SLUGS = new Set(BUILT_IN_SOLUTIONS.map((p) => p.slug));

/** Projects posted from the admin portal, listed on the /solutions overview page. */
export default function PostedProjects({ stage, tab }: { stage: string; tab?: "tested" | "designed" }) {
  const [projects, setProjects] = useState<SolutionRecord[]>([]);

  useEffect(() => {
    let mounted = true;
    fetch(`/api/solutions?stage=${stage}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (mounted && data.success && Array.isArray(data.solutions)) setProjects(data.solutions);
      })
      .catch((err) => console.warn(`Could not load projects for ${stage}:`, err));
    return () => {
      mounted = false;
    };
  }, [stage]);

  const visible = projects.filter(
    (p) =>
      !KNOWN_SLUGS.has(p.slug) &&
      (!tab || (p.sub_section_id === "designed-to-test" ? "designed" : "tested") === tab)
  );

  return visible.map((p) => {
    const summary = p.sections_json?.find((s) => s.body)?.body.replace(/\*\*/g, "") || p.description;
    return (
      <div key={p.slug} className="p-8 sm:p-10 bg-zinc-50/60 border border-zinc-200/80 rounded-3xl space-y-4 shadow-xs">
        <h3 className="text-2xl font-bold text-zinc-950 leading-tight">
          {p.subtitle ? `${p.title}: ${p.subtitle}` : p.title}
        </h3>
        <p className="text-[15.5px] text-zinc-700 leading-relaxed font-light line-clamp-4">{summary}</p>
        <Link
          href={`/solutions/${stage}#${p.slug}`}
          className="inline-flex items-center gap-2 text-[14px] font-semibold text-zinc-900 hover:underline"
        >
          <span>Read more</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  });
}
