"use client";

import { useState, useEffect, useMemo, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { FileText, ArrowLeft, ArrowRight, ExternalLink, ChevronDown } from "lucide-react";

export interface PublicationType {
  title: string;
  link: string;
  doi?: string;
  journal?: string;
}

export interface SolutionBoxType {
  id?: string;
  title: string;
  subtitle?: string;
  description: ReactNode | ReactNode[];
  image?: string;
  badge?: string;
  linkText?: string;
  linkUrl?: string;
  publications?: PublicationType[];
}

export interface SolutionSubSectionType {
  subSectionId?: string;
  subSectionTitle: string;
  tabLabel?: string;
  subSectionSubtitle?: string;
  badge?: string;
  projects: SolutionBoxType[];
}

interface SolutionStageTemplateProps {
  stageId: "scale" | "test" | "innovate" | "pipeline";
  stageNumber: string;
  stageName: string;
  stageSubtitle?: string;
  colorClass: string;
  badgeBgClass: string;
  borderClass: string;
  subSections?: SolutionSubSectionType[];
  projects?: SolutionBoxType[];
  introText?: ReactNode;
  /** Extra content rendered under each project's description (e.g. the Pipeline donate banner). */
  projectFooter?: (project: SolutionBoxType) => ReactNode;
  /** Image used when an API project has no image_url. Pass null to render no image. */
  defaultImage?: string | null;
  /** Shown when the API returns no projects and no fallback `projects` were given. */
  emptyMessage?: string;
}

type ApiSolutionProject = SolutionBoxType & { subSectionId?: string };

/**
 * Places API projects into the page's sub-section tabs (used by the Test page).
 * - A project whose slug matches a hardcoded project id replaces it in place.
 * - Otherwise it is appended to the tab named by its sub_section_id, or the first tab.
 */
function mergeIntoSubSections(
  subSections: SolutionSubSectionType[],
  apiProjects: ApiSolutionProject[]
): SolutionSubSectionType[] {
  const merged = subSections.map((sub) => ({ ...sub, projects: [...sub.projects] }));
  for (const project of apiProjects) {
    const existing = merged.find((sub) => sub.projects.some((p) => p.id && p.id === project.id));
    if (existing) {
      existing.projects = existing.projects.map((p) => (p.id === project.id ? project : p));
      continue;
    }
    const target = merged.find((sub) => sub.subSectionId && sub.subSectionId === project.subSectionId) ?? merged[0];
    target.projects.push(project);
  }
  return merged;
}

export default function SolutionStageTemplate({
  stageId,
  stageName,
  colorClass,
  borderClass,
  subSections,
  projects,
  introText,
  projectFooter,
  defaultImage = "/health_process.jpg",
  emptyMessage,
}: SolutionStageTemplateProps) {
  // null until the API answers; [] when the stage has no published projects
  const [apiProjects, setApiProjects] = useState<ApiSolutionProject[] | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<string>(
    subSections && subSections.length > 0 ? subSections[0].subSectionId || "0" : ""
  );

  useEffect(() => {
    let mounted = true;
    fetch(`/api/solutions?stage=${encodeURIComponent(stageId)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        if (data.success && Array.isArray(data.solutions)) {
          const mapped: ApiSolutionProject[] = data.solutions.map((s: any) => ({
            id: s.slug || String(s.id),
            title: s.title,
            subtitle: s.subtitle,
            badge: s.badge,
            image: s.image_url || defaultImage || undefined,
            description: s.description,
            linkText: s.link_text,
            linkUrl: s.link_url,
            publications: Array.isArray(s.publications_json) ? s.publications_json : [],
            subSectionId: s.sub_section_id || undefined,
          }));
          setApiProjects(mapped);
        } else {
          setApiProjects([]);
        }
      })
      .catch((err) => {
        console.warn(`Could not load dynamic projects for ${stageId}:`, err);
        if (mounted) setApiProjects([]);
      });

    return () => {
      mounted = false;
    };
  }, [stageId, defaultImage]);

  // Flat list pages (Scale / Innovate / Pipeline): API projects replace the hardcoded
  // fallback once at least one exists, as before.
  const activeProjects: SolutionBoxType[] =
    apiProjects && apiProjects.length > 0 ? apiProjects : projects || [];

  // Tabbed pages (Test): API projects are merged into the tabs instead of being dropped.
  const displaySubSections = useMemo(
    () =>
      subSections && subSections.length > 0 && apiProjects && apiProjects.length > 0
        ? mergeIntoSubSections(subSections, apiProjects)
        : subSections,
    [subSections, apiProjects]
  );

  useEffect(() => {
    if (!displaySubSections || displaySubSections.length === 0) return;
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const matchedSub = displaySubSections.find((s) => s.subSectionId === hash);
    if (matchedSub && matchedSub.subSectionId) {
      setActiveSubTab(matchedSub.subSectionId);
      return;
    }
    const parentSub = displaySubSections.find((s) => s.projects.some((p) => p.id === hash));
    if (parentSub && parentSub.subSectionId) {
      setActiveSubTab(parentSub.subSectionId);
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  }, [displaySubSections]);

  // 3 stages in exact requested order: Innovate -> Test -> Scale
  const stages = [
    {
      id: "innovate",
      label: "Innovate",
      href: "/solutions/innovate",
      image: "/health_process.jpg",
      description: "Innovate health solutions with local communities and governments.",
      arrowColor: "text-primary-pink",
      borderColor: "border-primary-pink",
    },
    {
      id: "test",
      label: "Test",
      href: "/solutions/test",
      image: "/who_we_are_team.jpg",
      description: "Prove it works, adapt it and test until the evidence is established.",
      arrowColor: "text-secondary-blue",
      borderColor: "border-secondary-blue",
    },
    {
      id: "scale",
      label: "Scale",
      href: "/solutions/scale",
      image: "/hero_complex_solve.jpg",
      description: "Help to integrate into public health systems for larger impact.",
      arrowColor: "text-accent-purple",
      borderColor: "border-accent-purple",
    },
  ];

  const activeIndex = stages.findIndex((st) => st.id === stageId);
  const activeStage = stages[activeIndex >= 0 ? activeIndex : 0];

  // Alignment positions for the pointer arrow on top of the description box
  const arrowPositionClasses = [
    "left-[16.66%]", // Innovate center
    "left-1/2",      // Test center
    "left-[83.33%]", // Scale center
  ];

  const showStandaloneHeading =
    stageName && stageId !== "scale" && stageId !== "test" && stageId !== "innovate";

  return (
    <div className="mx-auto max-w-7xl w-full px-6 sm:px-8 py-12 flex flex-col flex-1 bg-white animate-in fade-in duration-300">

      {/* Top Left Navigation Back Button */}
      <div className="flex items-center justify-between gap-4 mb-8 pb-4">
        <Link
          href="/"
          className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary-pink text-white shadow-sm hover:bg-primary-pink/90 hover:scale-110 active:scale-95 transition-all duration-200 shrink-0 cursor-pointer"
          aria-label="Back to home"
        >
          <ArrowLeft className="h-5 w-5 stroke-[2.5]" />
        </Link>
      </div>

      {/* Stage Progress Indicator */}
      {stageId !== "pipeline" && (
        <div className="mb-14 bg-zinc-50/80 border border-zinc-200/80 p-6 sm:p-8 rounded-3xl flex flex-col items-center w-full max-w-5xl mx-auto shadow-xs relative">
          <h2 className="text-base sm:text-lg lg:text-xl font-bold text-zinc-900 text-center mb-8 max-w-4xl leading-relaxed">
            Our solutions move through these stages dynamically, starting with new ideas that we test and then scale.
          </h2>

          <div className="flex items-start justify-center w-full max-w-4xl px-2 sm:px-4 relative">
            {stages.map((st, index) => {
              const isActive = stageId === st.id;
              const isLast = index === stages.length - 1;

              const getStageColors = (id: string) => {
                if (id === "scale") {
                  return {
                    circle: "border-accent-purple shadow-xl shadow-accent-purple/25 ring-4 ring-accent-purple/20 ring-offset-2 w-20 h-20 sm:w-24 sm:h-24",
                    label: "text-accent-purple font-bold tracking-widest",
                  };
                }
                if (id === "test") {
                  return {
                    circle: "border-secondary-blue shadow-xl shadow-secondary-blue/25 ring-4 ring-secondary-blue/20 ring-offset-2 w-20 h-20 sm:w-24 sm:h-24",
                    label: "text-secondary-blue font-bold tracking-widest",
                  };
                }
                return {
                  circle: "border-primary-pink shadow-xl shadow-primary-pink/25 ring-4 ring-primary-pink/20 ring-offset-2 w-20 h-20 sm:w-24 sm:h-24",
                  label: "text-primary-pink font-bold tracking-widest",
                };
              };

              const colors = getStageColors(st.id);

              return (
                <div key={st.id} className="flex items-start flex-1 last:flex-initial">
                  {/* Circle Button + Photo + Title */}
                  <Link
                    href={st.href}
                    className="flex flex-col items-center justify-start text-center transition-all duration-300 relative group w-36 sm:w-48 shrink-0 mx-auto active:scale-95"
                  >
                    <div
                      className={`rounded-full flex items-center justify-center transition-all duration-300 overflow-hidden relative border-2 shrink-0 ${isActive
                          ? `${colors.circle} border-current z-10`
                          : "bg-zinc-200 border-zinc-300 w-16 h-16 sm:w-20 sm:h-20 hover:border-zinc-400 group-hover:scale-105 opacity-70 group-hover:opacity-100"
                        }`}
                    >
                      <Image
                        src={st.image}
                        alt={st.label}
                        fill
                        className={`object-cover transition-all duration-300 ${isActive
                            ? "scale-105 opacity-100 saturate-100"
                            : "opacity-60 saturate-50 group-hover:opacity-100 group-hover:scale-105 group-hover:saturate-100"
                          }`}
                      />
                    </div>

                    <span
                      className={`mt-3 font-equip text-[12px] sm:text-[14px] uppercase transition-all duration-300 ${isActive ? colors.label : "text-zinc-500 group-hover:text-zinc-900 font-semibold"
                        }`}
                    >
                      {st.label}
                    </span>

                    {/* Animated Down Arrow on Active Stage */}
                    {isActive && (
                      <ChevronDown className={`w-5 h-5 ${st.arrowColor} animate-bounce mt-1 stroke-[3] transition-all`} />
                    )}
                  </Link>

                  {/* Connecting Line */}
                  {!isLast && (
                    <div className="flex-1 flex justify-center items-center px-1 sm:px-2 pt-8 sm:pt-10">
                      <div className="h-[2.5px] w-full bg-zinc-300 rounded-full" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Animated Description Box with Pointer Arrow & Action Button */}
          {activeStage && (
            <div className="mt-6 w-full max-w-3xl relative animate-in fade-in slide-in-from-top-2 duration-300">

              {/* Triangle Caret Arrow Pointing directly to selected stage */}
              <div
                className={`absolute -top-2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-b-8 transition-all duration-300 ${activeIndex === 0
                    ? "border-b-primary-pink"
                    : activeIndex === 1
                      ? "border-b-secondary-blue"
                      : "border-b-accent-purple"
                  } ${arrowPositionClasses[activeIndex] || "left-1/2"}`}
              />

              {/* Box Content with Description & Stage Button */}
              <div className={`p-5 sm:p-6 bg-white rounded-2xl border-2 shadow-sm text-center transition-all duration-300 flex flex-col items-center gap-4 ${activeStage.borderColor}`}>
                <p className="text-black font-semibold text-[15.5px] sm:text-[17px] leading-relaxed max-w-2xl mx-auto">
                  {activeStage.description}
                </p>

                {/* Stage CTA Buttons */}
                {stageId === "innovate" && (
                  <Link
                    href="/donate"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary-pink text-white font-semibold text-sm shadow-md shadow-primary-pink/20 hover:bg-primary-pink/90 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                  >
                    <span>Fund our innovation</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </Link>
                )}

                {stageId === "test" && (
                  <Link
                    href="/#partner-with-us"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-secondary-blue text-white font-semibold text-sm shadow-md shadow-secondary-blue/20 hover:bg-secondary-blue/90 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                  >
                    <span>Support us to adapt</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </Link>
                )}

                {stageId === "scale" && (
                  <Link
                    href="/#partner-with-us"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-accent-purple text-white font-semibold text-sm shadow-md shadow-accent-purple/20 hover:bg-accent-purple/90 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                  >
                    <span>Support us to Scale</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stage Header */}
      {showStandaloneHeading && (
        <div className="max-w-4xl mx-auto w-full mb-12">
          <h1 className="font-serif font-light text-4xl sm:text-5xl uppercase tracking-wider leading-tight text-zinc-950">
            {stageName}
          </h1>
          <div className={`h-1.5 w-20 rounded-full bg-current ${colorClass} mt-3`} />
        </div>
      )}

      {/* Intro Text Section */}
      {introText && (
        <div className="max-w-4xl mx-auto w-full mb-12">
          <div className="text-[16px] sm:text-[17px] text-zinc-700 leading-relaxed font-light">
            {introText}
          </div>
        </div>
      )}

      {/* Sub-section Tabs Menu Bar */}
      {displaySubSections && displaySubSections.length > 1 && (
        <div className="w-full max-w-4xl mx-auto mb-14 sm:mb-16 scroll-mt-28">
<<<<<<< HEAD
          <div className="grid grid-cols-1 sm:grid-cols-2 w-full shadow-xs rounded-xl">
            {subSections.map((sub, sIdx) => {
=======
          <div className="grid grid-cols-1 sm:grid-cols-2 w-full shadow-xs rounded-xl overflow-hidden">
            {displaySubSections.map((sub, sIdx) => {
>>>>>>> 7354dbad9000015af65ebc0ca1d0f049faa44a0a
              const tabId = sub.subSectionId || String(sIdx);
              const isActive = activeSubTab === tabId;
              const isFirst = sIdx === 0;
              const isLast = sIdx === subSections.length - 1;
              const displayLabel = (
                sub.tabLabel || sub.subSectionTitle.replace(/^\d+\.\d+\s+/, "")
              ).toUpperCase();

              return (
                <button
                  key={sIdx}
                  type="button"
                  onClick={() => {
                    setActiveSubTab(tabId);
                    if (sub.subSectionId) {
                      window.history.replaceState(null, "", `#${sub.subSectionId}`);
                    }
                  }}
<<<<<<< HEAD
                  className={`relative py-4 sm:py-5 px-4 text-center uppercase text-[13px] sm:text-[14px] md:text-[15px] font-bold tracking-wider text-white transition-all duration-200 cursor-pointer select-none flex items-center justify-center active:scale-[0.99] ${
                    isFirst ? "rounded-t-xl sm:rounded-tr-none sm:rounded-l-xl" : ""
                  } ${
                    isLast ? "rounded-b-xl sm:rounded-bl-none sm:rounded-r-xl" : ""
                  } ${
                    isActive
=======
                  className={`relative py-4 sm:py-5 px-4 text-center uppercase text-[13px] sm:text-[14px] md:text-[15px] font-bold tracking-wider text-white transition-all duration-200 cursor-pointer select-none flex items-center justify-center active:scale-[0.99] ${isActive
>>>>>>> 7354dbad9000015af65ebc0ca1d0f049faa44a0a
                      ? "bg-secondary-blue brightness-100 z-10 shadow-md"
                      : "bg-[#008ea8] hover:bg-[#009ebd] hover:brightness-105 opacity-95 hover:opacity-100"
                    }`}
                >
                  <span className="leading-snug">{displayLabel}</span>

                  {isActive && (
                    <span
                      className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-[12px] border-x-transparent border-t-[10px] sm:border-x-[14px] sm:border-t-[12px] border-t-secondary-blue z-20 pointer-events-none"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Content Layout */}
      <div className="max-w-4xl mx-auto w-full space-y-16">
        {displaySubSections && displaySubSections.length > 0 ? (
          displaySubSections
            .filter((sub, sIdx) =>
              displaySubSections.length > 1 ? (sub.subSectionId || String(sIdx)) === activeSubTab : true
            )
            .map((sub, sIdx) => (
              <div
                key={sIdx}
                id={sub.subSectionId}
                className="space-y-12 scroll-mt-28 animate-in fade-in slide-in-from-bottom-2 duration-300"
              >
                <div className="space-y-14">
                  {sub.projects.map((proj, pIdx) => (
                    <SolutionBoxItem
                      key={proj.id || pIdx}
                      project={proj}
                      colorClass={colorClass}
                      borderClass={borderClass}
                      footer={projectFooter?.(proj)}
                    />
                  ))}
                </div>
              </div>
            ))
        ) : (
          <div className="space-y-14">
            {activeProjects.map((proj, pIdx) => (
              <SolutionBoxItem
                key={proj.id || pIdx}
                project={proj}
                colorClass={colorClass}
                borderClass={borderClass}
                footer={projectFooter?.(proj)}
              />
            ))}
            {apiProjects !== null && activeProjects.length === 0 && emptyMessage && (
              <p className="text-center text-zinc-500 text-[16px] py-12">{emptyMessage}</p>
            )}
          </div>
        )}
      </div>

    </div>
  );
}

/* Individual Full-Width Solution Item */
function SolutionBoxItem({
  project,
  colorClass,
  footer,
}: {
  project: SolutionBoxType;
  colorClass: string;
  borderClass?: string;
  footer?: ReactNode;
}) {
  const paragraphs = Array.isArray(project.description)
    ? project.description
    : typeof project.description === "string"
      ? project.description.split("\n\n")
      : [project.description];

  return (
    <div
      id={project.id}
      className="space-y-6 scroll-mt-28 pb-12 border-b border-zinc-200 last:border-b-0"
    >
      {/* 1. Heading: Subtitle & Title */}
      <div className="space-y-1.5 pb-2">
        <h3 className="text-2xl sm:text-3xl font-bold text-zinc-950 leading-snug">
          {project.subtitle ? (
            <>
              <span className="font-bold">{project.title}: </span>
              <span className="font-bold text-zinc-700">{project.subtitle}</span>
            </>
          ) : (
            project.title
          )}
        </h3>
      </div>

      {/* 2. Text / Description Paragraphs */}
      <div className="space-y-4">
        {paragraphs.map((para, i) => (
          <div
            key={i}
            className="text-body text-zinc-700 leading-relaxed font-light text-justify sm:text-left text-[16px] sm:text-[17px]"
          >
            {para}
          </div>
        ))}
        {footer && (
          <div className="text-body text-zinc-700 leading-relaxed font-light text-justify sm:text-left text-[16px] sm:text-[17px]">
            {footer}
          </div>
        )}
      </div>

      {/* 3. Photo / Image Placeholder */}
      {project.image && (
        <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-zinc-200 shadow-sm bg-zinc-100">
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 900px"
          />
        </div>
      )}

      {/* 4. Publications & Cross-Links */}
      {project.publications && project.publications.length > 0 && (
        <div className="pt-6 border-t border-zinc-100 space-y-4">
          <h4 className="text-[14px] font-bold uppercase tracking-wider text-zinc-900 select-none block">
            Learn More
          </h4>

          <ul className="space-y-3 pl-1">
            {project.publications.map((pub, idx) => {
              const isExternal = pub.link.startsWith("http");
              return (
                <li key={idx} className="flex gap-3 items-start group">
                  <div
                    className={`p-1.5 rounded-md bg-zinc-100 shrink-0 mt-0.5 group-hover:bg-primary-pink/10 transition-colors ${colorClass}`}
                  >
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <a
                      href={pub.link}
                      target={isExternal ? "_blank" : "_self"}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="text-[14.5px] font-medium text-zinc-800 hover:text-primary-pink transition-colors leading-relaxed inline-flex items-start gap-1.5"
                    >
                      <span>{pub.title}</span>
                      {isExternal && (
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 mt-1 opacity-60 group-hover:opacity-100" />
                      )}
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}