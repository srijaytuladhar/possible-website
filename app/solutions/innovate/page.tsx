"use client";

import React, { useState } from "react";
import Link from "next/link";
import SolutionStageTemplate, { SolutionBoxType } from "@/components/SolutionStageTemplate";

// Inline Share Button styled identically to the Fund button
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
      className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-primary-pink hover:bg-primary-pink/90 text-white text-xs font-semibold transition-all active:scale-95 shadow-2xs cursor-pointer"
      aria-label="Share"
    >
      {copied ? (
        <>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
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

export default function InnovatePage() {
  const projects: SolutionBoxType[] = [
    {
      id: "casa",
      title: "CASA",
      subtitle: "Supporting caregivers of children with Autism",
      description: [
        <div key="problem" className="space-y-1.5">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Problem:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            Autism spectrum disorder (ASD) affects how children communicate, interact, and manage their behavior, which can create significant challenges and stress for both children and caregivers. The WHO’s Caregiver Skills Training (CST) teaches caregivers practical strategies to support children with ASD, but caregivers may find it hard to use them at home because they lack support, forget what they learned, and find some recommendations conflict with local parenting practices.
          </p>
        </div>,

        <div key="solution" className="space-y-1.5 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Proposed Solution:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            We are co-creating CASA, a mobile health app to support caregivers of children with autism, alongside caregivers, health care workers and domain experts. It will provide culturally and locally contextualized simple, practical tips that caregivers can use at home to help children communicate, learn new skills, manage everyday challenges, and take care of their own well-being.
          </p>
        </div>,

        <div key="impact" className="space-y-2 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Impact:
          </strong>
          <p className="text-zinc-700 font-light text-[16px]">
            We are conducting a pilot study of CASA, and we expect to see:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
            <li>A culturally adapted mHealth app for caregivers and therapists</li>
            <li>A quick access to autism and behavioral strategies</li>
            <li>Reduced caregiver stress and better well-being</li>
            <li>Better access to specialized services</li>
          </ul>
        </div>,

        <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
          <Link
            href="/donate"
            className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-primary-pink hover:bg-primary-pink/90 text-white text-xs font-semibold transition-all active:scale-95 shadow-2xs"
          >
            Fund Our Innovations
          </Link>
          <ShareButton title="CASA - Supporting caregivers of children with Autism" />
        </div>
      ],
      image: "/solutions_innovate/CASA2.jpg",
      publications: [
        {
          title: "WHO Caregiver Skills Training Manual.",
          link: "https://www.who.int/publications/i/item/9789240048836"
        }
      ]
    },
    {
      id: "srhr-disabilities",
      title: "Making sexual and reproductive health care accessible and respectful for women with disabilities",
      description: [
        <div key="problem" className="space-y-1.5">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Problem:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            Around 16% of people worldwide live with some form of disability. Women make up more than half of this group globally, and nearly half in Nepal. Their sexual and reproductive health needs are often ignored by their families, their communities, and health services. A woman who is blind may be told by her family that she cannot take care of a child. A woman who is deaf may go to a pharmacy and never be asked if she is pregnant. A woman who uses a wheelchair may find that the toilet marked for people with disabilities is locked. These barriers keep many women with disabilities from getting the care they need.
          </p>
        </div>,

        <div key="what-we-did" className="space-y-2 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            What We Did:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            Partnering with the Nepal Disabled Women Association, we worked with 84 women with physical, hearing, and visual disabilities, as well as health workers and other stakeholders, in four districts of Nepal, to understand what women with disabilities need from sexual and reproductive health care. They told us women with disabilities need:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
            <li>Acceptance from their families and society</li>
            <li>Information in sign language, Braille, audio, and large print</li>
            <li>Health facilities they can use, beyond ramps</li>
            <li>Respectful care from trained health workers</li>
            <li>Safety from violence and support when it happens</li>
            <li>Help to communicate and find their way in health facilities</li>
          </ul>
        </div>,

        <div key="whats-next" className="space-y-1.5 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            What&apos;s Next:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            We will work with women with disabilities and other stakeholders to co-design an intervention that addresses these needs, and test it in community and health facility settings.
          </p>
        </div>,

        <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
          <Link
            href="/donate"
            className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-primary-pink hover:bg-primary-pink/90 text-white text-xs font-semibold transition-all active:scale-95 shadow-2xs"
          >
            Fund this work
          </Link>
          <ShareButton title="Making sexual and reproductive health care accessible and respectful for women with disabilities" />
        </div>
      ],
      image: "/solutions_innovate/Disability.JPG"
    }
  ];

  return (
    <SolutionStageTemplate
      stageId="innovate"
      stageNumber="3"
      stageName="INNOVATE"
      colorClass="text-primary-pink"
      badgeBgClass="bg-primary-pink/10"
      borderClass="border-primary-pink/20"
      projects={projects}
    />
  );
}