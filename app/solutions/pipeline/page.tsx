"use client";

<<<<<<< HEAD
import React from "react";
import SolutionStageTemplate from "@/components/SolutionStageTemplate";
=======
import React, { useState } from "react";
import Link from "next/link";
import SolutionStageTemplate from "@/components/SolutionStageTemplate";

// Inline Share Button
function ShareButton({ title, url }: { title: string; url?: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareUrl =
      url || (typeof window !== "undefined" ? window.location.href : "");

    const shareData = {
      title: title,
      text: title,
      url: shareUrl,
    };

    if (navigator.share && navigator.canShare?.(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // User cancelled share
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error("Failed to copy link", err);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all hover:opacity-80 active:scale-95 cursor-pointer text-amber-600 bg-amber-100 border-amber-500/20 shrink-0"
      aria-label="Share"
    >
      {copied ? (
        <>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
          <span>Copied!</span>
        </>
      ) : (
        <>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
          <span>Share</span>
        </>
      )}
    </button>
  );
}

// Compact Banner Component with Clean Heading
function DonateBanner({ title }: { title: string }) {
  return (
    <div className="w-full bg-white border border-zinc-200/80 rounded-xl p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-5 border-b-4 border-b-sky-500/30">
      {/* Heading */}
      <div className="max-w-xl text-left">
        <h3 className="text-base sm:text-lg font-bold text-[#00A1E4] tracking-tight leading-snug">
          Help fund this research
        </h3>
      </div>

      {/* Action Buttons: Donate (Pink) & Share */}
      <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
        <Link
          href="/donate"
          className="inline-flex items-center justify-center px-5 py-2 rounded-xl bg-primary-pink hover:bg-primary-pink/90 text-white font-semibold text-xs sm:text-sm shadow-2xs transition-all hover:scale-102 active:scale-98 flex-1 sm:flex-none text-center"
        >
          Donate now
        </Link>
        <ShareButton title={title} />
      </div>
    </div>
  );
}
>>>>>>> 7354dbad9000015af65ebc0ca1d0f049faa44a0a

export default function PipelinePage() {
  const introText = (
    <div className="bg-zinc-50/70 border border-zinc-300 rounded-2xl p-6 sm:p-8 text-zinc-700 text-[15px] sm:text-[16px] font-normal leading-relaxed text-left">
      Drawing on nearly two decades of work within Nepal’s public health system, we are developing new approaches to some of the most pressing gaps we see in communities. These include culturally grounded ways to nurture young children’s mental wellbeing in public schools, technology-supported supervision that helps frontline health workers deliver better care, and responses to the mental health effects of climate change and violence on women, adolescents, and families in vulnerable communities. Each is at an early stage and shaped by what we have learned on the ground. We are seeking collaborators and funders who share these priorities and want to help turn these ideas into action. To start a conversation, please write to{" "}
      <a 
        href="mailto:innovate@possiblehealth.org" 
        className="text-primary-pink hover:text-primary-pink/80 transition-colors"
      >
        innovate@possiblehealth.org
      </a>
      .
    </div>
  );

<<<<<<< HEAD
=======
  // Projects come from the API (solutions_projects, stage_id = 'pipeline') so they are
  // managed in the admin portal. Seed: scripts/seed_pipeline_projects.js

>>>>>>> 7354dbad9000015af65ebc0ca1d0f049faa44a0a
  return (
    <SolutionStageTemplate
      stageId="pipeline"
      stageNumber="4"
      stageName="PIPELINE"
      colorClass="text-amber-600"
      badgeBgClass="bg-amber-100 text-amber-800"
      borderClass="border-amber-500/20"
<<<<<<< HEAD
      projects={[]}
=======
>>>>>>> 7354dbad9000015af65ebc0ca1d0f049faa44a0a
      introText={introText}
      defaultImage={null}
      emptyMessage="New pipeline solutions will be listed here soon."
      projectFooter={(project) => <DonateBanner title={project.title} />}
    />
  );
}