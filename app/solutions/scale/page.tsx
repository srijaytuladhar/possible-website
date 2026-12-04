"use client";

import React, { useState } from "react";
import Link from "next/link";
import SolutionStageTemplate, { SolutionBoxType } from "@/components/SolutionStageTemplate";

// Inline Share Button styled identically to the Fund button (solid primary-pink pill)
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

export default function ScalePage() {
  const projects: SolutionBoxType[] = [
    {
      id: "longitudinal-care",
      title: "Community health workers: A home-based care program for pregnant women, newborns, and people with long-term illnesses",
      description: [
        <div key="problem" className="space-y-1.5">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Problem:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            Too often, health systems reach families only when they come to health facilities seeking care, leaving gaps in continuous support that could prevent illness, identify risks early, and address health needs before they become more serious. A pregnancy may go undetected until late, a newborn may miss a critical check-up, or high blood pressure goes unmanaged until it becomes an emergency. These gaps are costly and often preventable. Non-communicable diseases now cause about 74% of deaths globally and 64% in Nepal, maternal mortality remains high, at 197 deaths per 100,000 live births globally and 142 in Nepal. Yet health systems still invest mainly in treating illness rather than preventing it.
          </p>
        </div>,

        <div key="solution" className="space-y-1.5 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Our Solution:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            Professional community health workers (ProCHWs) close this gap by bringing continuous, integrated care into people’s homes. CHWs are local, trained, supervised, salaried, full-time, and digitally enabled. Possible, in collaboration with the government, designed the model, grounded in WHO’s guidelines for CHW programs, and tested it as a national pilot focused initially on maternal and child health services. We now provide technical support to build evidence for national scale-up expanding the care components to non-communicable diseases and mental health.
          </p>
        </div>,

        <div key="impact" className="space-y-2 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Impact:
          </strong>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
            <li>More births in health facilities: institutional births rose by an average of 30% after the program began, after accounting for other factors.</li>
            <li>Continuous care after childbirth: about 78–89% of postpartum women received at least one counseling home visit from a CHW within 60 days of giving birth.</li>
            <li>More women are choosing contraception after birth: postpartum contraceptive use was 2.2 times higher in the early postpartum period and 1.7 times higher in the late postpartum period compared with before the program.</li>
            <li>Reaching those most often left out, and lasting: 35% of enrolled families were dalit, janjati, or from other marginalized castes, and the program continued beyond the pilot period.</li>
            <li>Affordable within public budgets: about US$3.05 per person per year for the full program.</li>
          </ul>
        </div>,

        <div key="whats-next" className="space-y-1.5 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            What’s Next:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            We are working with the Government of Nepal to refine how the model is delivered, build evidence for adding non-communicable disease and mental health care, and scale it to support people across the life course.
          </p>
        </div>,

        <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
          <Link
            href="/donate"
            className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-primary-pink hover:bg-primary-pink/90 text-white text-xs font-semibold transition-all active:scale-95 shadow-2xs"
          >
            Fund us to scale
          </Link>
          <ShareButton title="Community health workers: A home-based care program for pregnant women, newborns, and people with long-term illnesses" />
        </div>
      ],
      image: "/baby.jpg",
      publications: [
        {
          title: "A Type II hybrid effectiveness-implementation study of an integrated CHW intervention to address maternal healthcare in rural Nepal.",
          link: "https://journals.plos.org/globalpublichealth/article?id=10.1371/journal.pgph.0001512"
        },
        {
          title: "Costing Analysis of a Pilot Community Health Worker Program in Rural Nepal.",
          link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7326517/"
        },
        {
          title: "Postpartum contraception outcomes from a pre-post effectiveness-implementation study of an integrated community health worker intervention in rural Nepal.",
          link: "https://doi.org/10.1186/s12978-025-02225-5"
        },
        {
          title: "The power of peers: an effectiveness evaluation of a cluster-controlled trial of group antenatal care in rural Nepal.",
          link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6805428/"
        },
        {
          title: "Comparing two data collection methods to track vital events in maternal and child health via community health workers in rural Nepal.",
          link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9327361/"
        },
        {
          title: "Labour conditions in dual-cadre community health worker programs: a systematic review.",
          link: "https://www.thelancet.com/action/showPdf?pii=S2214-109X%2823%2900357-1"
        }
      ]
    },
    {
      id: "collaborative-care",
      title: "Collaborative care for improving mental health care within primary health care settings",
      description: [
        <div key="problem" className="space-y-1.5">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Problem:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            Over 1 billion people worldwide live with a mental health condition, most of them live in low- and middle-income countries (LMICs). Yet, health systems in LMICs remain under-equipped and under-resourced to address them. Access is limited both by the inequitable concentration of specialized mental health services in better-resourced urban areas and by the limited capacity of non-specialists to provide mental healthcare.
          </p>
        </div>,

        <div key="solution" className="space-y-1.5 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Our Solution:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            The collaborative care model (CoCM) is a well-established, team-based, task-sharing approach that addresses these gaps; it extends the reach of scarce specialists by linking primary care providers (PCPs) to specialists, while building their own capacity to deliver care. We adapted the CoCM for resource-limited setting using a human-centered co-design approach, integrated capacity building training and support for primary care providers (PCPs), and tested it in a resource limited setting, a rural primary care clinic in Nepal. We put a counselor in the primary care clinic to do long visits needed to figure out what’s wrong. The doctor then treats the counselor’s assessment like a lab test (“the counselor says depression is severe, so I need to prescribe meds”). A psychiatrist reviews patient cases each week, catching and fixing errors, being supportive rather than punitive. Community health workers visit patients, reminding them to take meds and come back for therapy.
          </p>
        </div>,

        <div key="impact" className="space-y-2 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            Impact:
          </strong>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
            <li>A tested CoCM model built for resource-limited settings</li>
            <li>Care reaching more people: 862 unique patients screened for depression and 2,309 total clinic visits recorded.</li>
            <li>Patients getting better: 49% of patients saw a meaningful improvement in their depression - a drop of 50% in their PHQ-9 (depression) score.</li>
            <li>More capable primary care providers: health workers empowered to identify and manage depression in primary care settings, with ongoing support from specialists</li>
          </ul>
        </div>,

        <div key="whats-next" className="space-y-1.5 pt-2">
          <strong className="font-semibold text-zinc-950 block text-[17px]">
            What’s Next:
          </strong>
          <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
            The program has been embedded and expanded in a few selected government facilities where we are providing our technical support, helping over 10,000 patients (and counting). We are now informing WHO-endorsed training manuals for scale-up.
          </p>
        </div>,

        <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
          <Link
            href="/donate"
            className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-primary-pink hover:bg-primary-pink/90 text-white text-xs font-semibold transition-all active:scale-95 shadow-2xs"
          >
            Fund us to scale
          </Link>
          <ShareButton title="Collaborative care for improving mental health care within primary health care settings" />
        </div>
      ],
      image: "/COCM.jpg",
      publications: [
        {
          title: "Collaborative care model for depression in rural Nepal: a mixed-methods implementation research study.",
          link: "https://bmjopen.bmj.com/content/11/8/e048481"
        },
        {
          title: "Collaborative Care for Mental Health in Low- and Middle-Income Countries: A WHO Health Systems Framework Assessment of Three Programs.",
          link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5790311/"
        },
        {
          title: "Improving the Quality of Global Mental Health Services with Digital Tools: Best Practices and Lessons Learned from Rural Nepal.",
          link: "https://link.springer.com/article/10.1007/s41347-024-00389-8"
        },
        {
          title: "Addressing challenges for psychotherapy supervision in global mental health through experiential learnings from rural Nepal.",
          link: "https://doi.org/10.1186/s12982-025-00645-z"
        },
        {
          title: "Evidence-based, multilevel interventions for sustained behaviour change.",
          link: "https://www.thelancet.com/journals/langlo/article/PIIS2214-109X(23)00372-8/fulltext"
        }
      ]
    }
  ];

  return (
    <SolutionStageTemplate
      stageId="scale"
      stageNumber="1"
      stageName="SCALE"
      colorClass="text-accent-purple"
      badgeBgClass="bg-accent-purple/10"
      borderClass="border-accent-purple/20"
      projects={projects}
    />
  );
}