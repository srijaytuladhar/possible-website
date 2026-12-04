"use client";

import React, { useState } from "react";
import Link from "next/link";
import SolutionStageTemplate, { SolutionSubSectionType } from "@/components/SolutionStageTemplate";

// Inline Share Button styled identically to the Fund button (solid secondary-blue pill)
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
      className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-secondary-blue hover:bg-secondary-blue/90 text-white text-xs font-semibold transition-all active:scale-95 shadow-2xs cursor-pointer"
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

// Inline Donate Pill Button with matching Secondary Blue theme
function DonateActionLink({ label }: { label: string }) {
  return (
    <Link
      href="/donate"
      className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-secondary-blue hover:bg-secondary-blue/90 text-white text-xs font-semibold transition-all active:scale-95 shadow-2xs"
    >
      {label}
    </Link>
  );
}

export default function TestPage() {
  const subSections: SolutionSubSectionType[] = [
    {
      subSectionId: "tested-and-ready-for-scale",
      subSectionTitle: "2.1 EVIDENCE BUILT, READY FOR ADOPTION",
      tabLabel: "EVIDENCE BUILT, READY FOR ADOPTION",
      subSectionSubtitle:
        "Interventions validated through rigorous clinical and implementation trials, prepared for integration into national health systems.",
      badge: "Scale Readiness",
      projects: [
        {
          id: "milap",
          title: "MILAP",
          subtitle: "For intimate partner violence and mental health",
          description: [
            <div key="problem" className="space-y-1.5">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Problem:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Women in low- and middle-income countries like Nepal often live in multi-generational households and have fewer options to leave abusive relationships. In these contexts, intimate partner violence (IPV) may be influenced by several key family members (Pun et al., 2019; Shai et al., 2019). IPV is a well-established contributor to mental health conditions, often doubling the prevalence of depression. However, there is limited support for women who can’t leave their abusive relationships and continue to experience violence, negatively affecting their mental health.
              </p>
            </div>,

            <div key="solution" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Our Solution:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Talking to people in the community, we found that violence-free homes often had a supportive mother-in-law. So we carefully built a new intervention, MILAP (meaning “reunion/reconciliation” in Nepali), a culturally adapted multi-component family-based intervention engaging women experiencing IPV, their husbands and mothers-in-law. We first bring the mother-in-law in to shield the woman from family violence. Then we bring the husband and teach him communication and emotion regulation skills. MILAP consists of nine sessions focused on improving communication, managing stress and difficult emotions, and building healthier relationships.
              </p>
            </div>,

            <div key="impact" className="space-y-2 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Impact:
              </strong>
              <p className="text-zinc-700 font-light text-[16px]">
                The two phases of pilot studies showed:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
                <li>
                  <strong>MILAP is Safe and Accepted by families:</strong> MILAP was accepted by families, including husbands and MILs, and showed no sign of additional risk to women experiencing violence.
                </li>
                <li>
                  <strong>Improved relationships and empowered women:</strong> MILAP improved family and spousal relationships, fostered women’s involvement in family decision making, and enhanced women’s mobility, social networks and access to health services.
                </li>
                <li>
                  <strong>Less violence at home:</strong> women reporting IPV dropped from 52.5% before receiving intervention to 7.1% afterwards.
                </li>
                <li>
                  <strong>Fewer women experiencing depression:</strong> the percentage of women experiencing moderate to severe depressive symptoms declined from 68.8% before the intervention to 3.6% afterwards.
                </li>
              </ul>
            </div>,

            <div key="whats-next" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                What’s Next:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Following two successful pilots, we are currently testing MILAP with 300 families and measuring what it costs, as we prepare to scale it up. We are also developing a plan to integrate MILAP into a government-run, community health worker-led longitudinal care program.
              </p>
            </div>,

            <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
              <DonateActionLink label="Fund this to adapt" />
              <ShareButton title="MILAP — For intimate partner violence and mental health" />
            </div>
          ],
          image: "/solutions_test/MILAP.jpg",
          publications: [
            {
              title:
                "A multi-component family intervention to lower depression and address intimate partner violence (MILAP) among young married women in Nepal: a study protocol for a randomized controlled trial.",
              link: "https://link.springer.com/article/10.1186/s13063-026-09507-8"
            },
            {
              title: "Supporting women who cannot leave an abusive relationship.",
              link: "https://www.thelancet.com/journals/lanpsy/article/PIIS2215-0366(25)00400-6/fulltext"
            },
            {
              title: "Behind the seen: Searching for peace in a house with violence.",
              link: "https://journals.plos.org/globalpublichealth/article?id=10.1371/journal.pgph.0001512"
            },
            {
              title:
                "Daughters-in-law's perceptions and experiences with MILAP, a family-based intervention to reduce intimate partner violence and improve mental health in Nepal.",
              link: "https://link.springer.com/article/10.1007/s00737-025-01643-5"
            }
          ]
        },
        {
          id: "become",
          title: "BECOME",
          subtitle: "A home-based behavioral health intervention for NCD and MH conditions",
          description: [
            <div key="problem" className="space-y-1.5">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Problem:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Depression and anxiety often occur together with high blood pressure and diabetes. These conditions share common risks, including stress, isolation, tobacco use, inactivity, poor diet, and not taking medicine as prescribed. Counselling can help with both, but in Nepal, most patients receive only medicine. Doctors and nurses often have little time with each patient, are rarely trained in counselling, and do not always see its value. Community health workers (CHWs) can fill this gap, but they often give general advice, which rarely changes habits. Their work is also not always valued by health workers and health system leaders.
              </p>
            </div>,

            <div key="solution" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Our Solution:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                We designed BECOME (Behavioral Community-based COmbined Intervention for MEntal Health and NCDs), a home-based integrated behavioral intervention delivered by CHWs for depression and anxiety, and non-communicable diseases (hypertension and diabetes) together. BECOME works through three strategies:
              </p>
              <ol className="list-decimal pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed pt-1">
                <li>
                  Train and support CHWs in behavioral activation, stress management, and motivational interviewing (a counseling style that helps patients to link healthy behaviors to what matters most to them, rather than giving advice), backed by an mHealth app for real-time guidance and supervisor feedback.
                </li>
                <li>
                  <strong>Bring doctors along:</strong> CHWs train doctors to manage their own stress. Doctors learn, often without realizing, the value of good counseling and recommend it to patients.
                </li>
                <li>
                  <strong>Engage leaders:</strong> CHWs present patient stories to health system leaders, who see CHWs working in collaboration with clinicians worth paying and supporting.
                </li>
              </ol>
            </div>,

            <div key="impact" className="space-y-2 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Impact:
              </strong>
              <p className="text-zinc-700 font-light text-[16px]">
                We are currently testing BECOME with 700 patients within the public healthcare system, by training and supporting community health workers employed by the Government of Nepal. We are also measuring what it costs to deliver BECOME, to prepare for scale-up. We expect to see:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
                <li>Patients reporting fewer and milder symptoms of depression and anxiety</li>
                <li>Patients showing better control of blood pressure and blood sugar</li>
                <li>
                  Patients adopting healthier daily habits, for example, more physical activity, less tobacco use, healthier food eating habits, taking their medicine regularly, and attending regular clinic follow up
                </li>
                <li>
                  A program the government can sustain well delivered by CHWs, integrating within the existing primary health system.
                </li>
              </ul>
            </div>,

            <div key="whats-next" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                What’s Next:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                We are working with municipalities to integrate BECOME into the routine practice, following our pathway to scale.
              </p>
            </div>,

            <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
              <DonateActionLink label="Fund this to adapt" />
              <ShareButton title="BECOME — A home-based behavioral health intervention for NCD and MH conditions" />
            </div>
          ],
          image: "/solutions_test/BECOME.jpg",
          publications: [
            {
              title: "BECOME intervention: study protocol for a stepped wedge cluster randomized controlled trial.",
              link: "https://link.springer.com/article/10.1186/s13063-026-09457-1"
            },
            {
              title: "Cross-cultural adaptation of motivational interviewing for use in rural Nepal.",
              link: "https://pubmed.ncbi.nlm.nih.gov/33794990/"
            },
            {
              title: "Evidence-based, multilevel interventions for sustained behaviour change.",
              link: "https://pubmed.ncbi.nlm.nih.gov/37858578/"
            },
            {
              title: "Strengthening Community Health Systems Through Longitudinal Care",
              link: "/solutions/scale#longitudinal-care"
            }
          ]
        },
        {
          id: "commit",
          title: "COMMIT",
          subtitle: "Improving treatment compliance using mHealth app",
          description: [
            <div key="problem" className="space-y-1.5">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Problem:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Globally, depression is a leading cause of disability, with more than 80% of its burden occurring in low- and middle-income countries (LMICs). Evidence-based treatments for depression are increasingly available, but adherence is often poor, and the same is true for many people living with HIV, especially young people. Clinicians counsel patients to stay on treatment, but usually by telling them what they “should” or “shouldn’t” do. There are proven counseling techniques that help clinicians see things from the patient’s point of view instead of shaming them, but these skills take time to build and are easy to lose, so clinicians slip back into old habits.
              </p>
            </div>,

            <div key="solution" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Our Solution:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                COMMIT is an mHealth app designed with people with lived experience, health workers and the government, to support healthcare providers to motivate patients to stay engaged in their treatment and care. We treat counseling as a skill to be coached. We ask counselors to audio record a visit, with the patient’s consent, and review it with an expert for specific feedback to improve their counseling skills.
              </p>
            </div>,

            <div key="impact" className="space-y-2 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Impact:
              </strong>
              <p className="text-zinc-700 font-light text-[16px]">
                We tested COMMIT to help young people with HIV and separately, patients with depression, to help them regularly take medicines:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
                <li>High acceptance by health care workers</li>
                <li>Supportive supervision helped maintaining motivational interviewing skills</li>
              </ul>
            </div>,

            <div key="whats-next" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                What’s Next:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Based on this study’s finding that stigma is one barrier to HIV treatment adherence, we co-designed INCLUDE, a digital health intervention that addresses intersectional stigma experienced by people living with HIV in healthcare settings of Nepal. We are currently testing its acceptability, feasibility and preliminary impact.
              </p>
            </div>,

            <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
              <DonateActionLink label="Fund this to adapt" />
              <ShareButton title="COMMIT — Improving treatment compliance using mHealth app" />
            </div>
          ],
          image: "/solutions_test/commit_updated.jpg",
          publications: [
            {
              title:
                "Community health workers' barriers and facilitators to use a novel mHealth tool for motivational interviewing to improve adherence to care among youth living with HIV in rural Nepal.",
              link: "https://journals.plos.org/globalpublichealth/article?id=10.1371/journal.pgph.0002911"
            },
            {
              title: "Cross-cultural adaptation of motivational interviewing for use in rural Nepal.",
              link: "https://link.springer.com/article/10.1186/s40359-021-00557-y"
            },
            {
              title: "Improving the quality of global mental health services with digital tools: Best practices and lessons learned from rural Nepal.",
              link: "https://doi.org/10.1007/s41347-024-00389-8"
            }
          ]
        },
        {
          id: "perinatal-mental-health",
          title: "Perinatal Mental Health",
          subtitle: "Integrating perinatal mental health into routine Community Health Worker-led longitudinal care",
          description: [
            <div key="problem" className="space-y-1.5">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Problem:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Mental health problems during pregnancy and after birth (the perinatal period) are common but often neglected worldwide. Many women are never identified or treated because screening is limited, few specialists are available, and mental health is poorly integrated into routine perinatal care.
              </p>
            </div>,

            <div key="solution" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Our Solution:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                We developed an evidence-based intervention for perinatal depression by integrating WHO Thinking Healthy Programme (THP) into an existing longitudinal community health worker (CHW) program that follows women over time. Instead of offering mental health care as a separate service, CHWs deliver THP during their ongoing contacts with women throughout the perinatal period, which supports continuity of care and reduces the stigma of seeking mental health services.
              </p>
            </div>,

            <div key="impact" className="space-y-2 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Impact:
              </strong>
              <p className="text-zinc-700 font-light text-[16px]">
                Our experience in adapting and integrating the THP into the existing CHW program in one of the districts found:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
                <li>Decline in depressive symptoms, with EPDS score reduction from 12.6 to 3.9 by 9 months</li>
                <li>High acceptability and perceived usefulness among both CHWs and women, with 98.1% THP session completion rate</li>
                <li>CHWs’ constant community presence, and supportive supervision normalized mental health conversation overcoming initial barriers.</li>
              </ul>
            </div>,

            <div key="whats-next" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                What’s Next:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                We are advocating with government, health workers, and communities to integrate mental health care in routine care for pregnant women and new mothers. We are also working with local municipalities to offer these services to more women through CHWs.
              </p>
            </div>,

            <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
              <DonateActionLink label="Support us to scale" />
              <ShareButton title="Perinatal Mental Health — Integrating perinatal mental health into routine Community Health Worker-led longitudinal care" />
            </div>
          ],
          image: "/solutions_test/perinatal.jpg",
          publications: [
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
              title: "Addressing challenges for psychotherapy supervision in global mental health through experiential learnings from rural Nepal.",
              link: "https://doi.org/10.1186/s12982-025-00645-z"
            },
            {
              title: "Beyond Maternal and Child Health: Refining CHW Models for Chronic and Life course Approaches to Care. Current Opinion in Epidemiology and Public Health (Forthcoming)",
              link: "#"
            },
            {
              title: "Strengthening Community Health Systems Through Longitudinal Care",
              link: "/solutions/scale#longitudinal-care"
            }
          ]
        }
      ]
    },
    {
      subSectionId: "designed-to-test",
      subSectionTitle: "2.2 DESIGNED TO TEST",
      tabLabel: "DESIGNED TO TEST",
      subSectionSubtitle:
        "Co-designed interventions currently undergoing feasibility, acceptability, and early clinical effectiveness evaluations.",
      badge: "Early Evaluation",
      projects: [
        {
          id: "include",
          title: "INCLUDE",
          subtitle: "Addressing intersectional stigma and improving HIV care",
          description: [
            <div key="problem" className="space-y-1.5">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Problem:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                People living with HIV often face stigma and discrimination, and the burden is greater for those who also face discrimination because of their gender, race, or mental health. Due to the fear of this stigma, and of others finding out their HIV status, about one-third of people living with HIV stop taking their medication. But most health care workers say they don’t have negative attitudes or stigmatizing behaviors.
              </p>
            </div>,

            <div key="solution" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Our Solution:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                INCLUDE is a digital tool co-designed with the government and communities, including people living with HIV. At each visit to an HIV clinic, patients rate their experience of stigma in care and how much it was linked to their HIV status, mental health, sexual orientation or ethnicity. INCLUDE compares these scores with earlier visits. All of this information feeds into a dashboard that provides clinicians with a clear picture of how intersectional stigma affects care, along with targeted actionable stigma reduction strategies using motivational interviewing techniques. Each month, the clinic team meets to review the results and agree on changes, such as staff training and peer support groups.
              </p>
            </div>,

            <div key="impact" className="space-y-2 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Impact:
              </strong>
              <p className="text-zinc-700 font-light text-[16px]">
                We are testing INCLUDE at four HIV clinics, together with the government. We expect to see:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
                <li>Stigma checks and responses become part of routine HIV care</li>
                <li>People living with HIV reporting less stress, anxiety and depression</li>
                <li>More people taking their HIV medicine regularly and keeping the viral load under control</li>
                <li>Respectful and inclusive HIV care guidelines led by health care workers.</li>
              </ul>
            </div>,

            <div key="whats-next" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                What’s Next:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                If this works, we will help the Nepal government to test it for scale-up and integrate into routine HIV care. We also plan to feed these stigma-related data into the government’s DHIS.
              </p>
            </div>,

            <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
              <DonateActionLink label="Fund this to adapt" />
              <ShareButton title="INCLUDE — Addressing intersectional stigma and improving HIV care" />
            </div>
          ],
          image: "/solutions_test/include_latest.jpg",
          publications: [
            {
              title:
                "Community health workers' barriers and facilitators to use a novel mHealth tool for motivational interviewing to improve adherence to care among youth living with HIV in rural Nepal.",
              link: "https://pubmed.ncbi.nlm.nih.gov/38990929/"
            },
            {
              title: "Improving the quality of global mental health services with digital tools: Best practices and lessons learned from rural Nepal. Journal of Technology in Behavioral Science.",
              link: "https://doi.org/10.1007/s41347-024-00389-8"
            },
            {
              title: "COMMIT — Improving treatment compliance using mHealth app",
              link: "#commit"
            }
          ]
        },
        {
          id: "p-supp",
          title: "P-SuPP",
          subtitle: "Strengthening suicide screening and management in primary health care",
          description: [
            <div key="problem" className="space-y-1.5">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Problem:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Suicide causes more than one in every 100 deaths worldwide. In Nepal, 6.5% of adults currently have thoughts of suicide, yet only four in ten adults with a mental health condition have talked to anyone about their symptoms. Primary health care facilities are often the first place people go for care, but health workers there rarely ask patients about suicidal thoughts, help them plan how to stay safe, or follow up after their visit. Many health workers lack training or feel unsure about raising a topic that carries strong stigma.
              </p>
            </div>,

            <div key="solution" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Our Solution:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Together with people with lived experience, local stakeholders, and experts, we co-designed P-SuPP. It builds on the WHO mhGAP suicide module and adapts it to Nepal&apos;s culture and primary health care system. P-SuPP trains health workers to ask patients about suicidal thoughts with confidence, help those at risk plan how to stay safe, and stay in contact with them after their visit.
              </p>
            </div>,

            <div key="impact" className="space-y-2 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Impact:
              </strong>
              <p className="text-zinc-700 font-light text-[16px]">
                We are currently testing P-SuPP in primary health care. It aims to:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
                <li>Help health workers identify people at risk of suicide early</li>
                <li>Ensure people at risk receive a safety plan and the care they need</li>
                <li>Keep patients in contact with health services after their visit</li>
                <li>Reduce suicidal behaviors, including attempts</li>
                <li>Make suicide care a routine part of primary health care</li>
              </ul>
            </div>,

            <div key="whats-next" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                What’s Next:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                The Government of Nepal has introduced a new national guideline (2026) on suicide risk assessment and management. Learning from P-SuPP will help strengthen how the guideline is put into practice, and we plan to work with the government to scale it for wider reach.
              </p>
            </div>,

            <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
              <DonateActionLink label="Support this idea" />
              <ShareButton title="P-SuPP — Strengthening suicide screening and management in primary health care" />
            </div>
          ],
          image: "/solutions_test/psupp.jpg",
          publications: [
            {
              title: "National Guideline on Suicide Risk Assessment and Management 2083",
              link: "#"
            }
          ]
        },
        {
          id: "become-d",
          title: "BECOME-D",
          subtitle: "Dementia support intervention for older adults and their caregivers at home",
          description: [
            <div key="problem" className="space-y-1.5">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Problem:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                The world&apos;s population, including Nepal&apos;s, is aging quickly, and the number of people over 60 is expected to double by 2050. Many older adults with dementia also live with depression, anxiety, high blood pressure, or diabetes, which makes their care more complex. Yet there are few locally adapted services to support them, and community programs for mental health and chronic diseases often leave out people with dementia. Families provide most of the care, usually with little guidance or support.
              </p>
            </div>,

            <div key="solution" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Our Solution:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                We adapted BECOME, our community-based program for mental health and chronic diseases, to support people with dementia and their caregivers together. We did this with a 12-member advisory board of clinicians, caregivers, community stakeholders, and people with lived experience. Over nine weekly sessions, trained community health workers help people with dementia manage anxiety and depression, and build healthy habits to control blood pressure and diabetes. Caregivers join every session and learn skills to support their loved ones at home.
              </p>
            </div>,

            <div key="impact" className="space-y-2 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Impact:
              </strong>
              <p className="text-zinc-700 font-light text-[16px]">
                A culturally and contextually adapted BECOME-D, pilot-tested with people living with dementia and their caregivers, showed:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
                <li>
                  <strong>High retention and adherence rate:</strong> all participants completed the intervention (100% completion) and took their medications as prescribed (100% adherence).
                </li>
                <li>
                  <strong>Better mental health and quality of life:</strong> improvement in depression and anxiety symptoms (HSCL-25 depression 2.02 → 1.90; anxiety 2.18 → 1.90) and quality of life (3.2 → 3.5) pre- versus post-intervention.
                </li>
                <li>
                  <strong>Better physical health:</strong> mean systolic blood pressure fell from 149.6 to 140.0 mmHg, and the share of participants who were physically active rose from 17% to 67% over two months.
                </li>
                <li>
                  <strong>Gains for caregivers too:</strong> improvement in caregivers’ anxiety and depression symptoms (1.38 → 1.26 and 1.31 → 1.27), with physical and psychological health improving and overall quality of life holding steady at two-month follow-up.
                </li>
              </ul>
            </div>,

            <div key="whats-next" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                What’s Next:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                We will test BECOME-D with a larger number of families. We will measure how well it works and how much it costs to deliver sessions in dyad to prepare for scale up.
              </p>
            </div>,

            <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
              <DonateActionLink label="Fund this to adapt" />
              <ShareButton title="BECOME-D — Dementia support intervention for older adults and their caregivers at home" />
            </div>
          ],
          image: "/solutions_test/becomeD.png",
          publications: [
            {
              title: "BECOME intervention: study protocol for a stepped wedge cluster randomized controlled trial.",
              link: "https://pubmed.ncbi.nlm.nih.gov/41580851/"
            },
            {
              title: "Cross-cultural adaptation of motivational interviewing for use in rural Nepal.",
              link: "https://pubmed.ncbi.nlm.nih.gov/33794990/"
            },
            {
              title: "Evidence-based, multilevel interventions for sustained behaviour change.",
              link: "https://pubmed.ncbi.nlm.nih.gov/37858578/"
            },
            {
              title: "BECOME — A home-based behavioral health intervention for NCD and MH conditions",
              link: "#become"
            },
            {
              title: "CHW-led longitudinal care",
              link: "/solutions/scale#longitudinal-care"
            }
          ]
        },
        {
          id: "chissa",
          title: "Chissa",
          subtitle: "A mobile tool to support gay and bisexual men at risk of suicide",
          description: [
            <div key="problem" className="space-y-1.5">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Problem:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Suicide causes more than 700,000 deaths worldwide each year. Gay, bisexual, and other men who have sex with men (GBMSM) are among those at highest risk. Yet mental health services rarely reach them.
              </p>
            </div>,

            <div key="solution" className="space-y-1.5 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Proposed Solution:
              </strong>
              <p className="text-zinc-700 leading-relaxed font-light text-[16px]">
                Chissa is a mobile tool that notices when a person&apos;s risk of suicide rises and offers support at that moment. We are building it with GBMSM communities, based on their own preferences for mobile support. The name comes from a word of love and admiration used among GBMSM communities in Nepal, reflecting a caring, community-centered approach to suicide prevention.
              </p>
            </div>,

            <div key="impact" className="space-y-2 pt-2">
              <strong className="font-semibold text-zinc-950 block text-[17px]">
                Impact:
              </strong>
              <p className="text-zinc-700 font-light text-[16px]">
                Together with GBMSM communities and local health partners, we are testing which types of support work best and when. We expect to see:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 font-light text-[16px] leading-relaxed">
                <li>Support that fits the needs and culture of GBMSM in Nepal</li>
                <li>Fewer suicidal thoughts and attempts</li>
                <li>More people using suicide support services</li>
              </ul>
            </div>,

            <div key="actions" className="pt-3 flex items-center gap-3 flex-wrap">
              <DonateActionLink label="Fund this to adapt" />
              <ShareButton title="Chissa — A mobile tool to support gay and bisexual men at risk of suicide" />
            </div>
          ],
          image: "/solutions_test/Chissa.jpg",
          publications: [
            {
              title: "Preferences for mHealth Intervention to Address Mental Health Challenges Among Men Who Have Sex With Men in Nepal: Qualitative Study.",
              link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11015371/"
            },
            {
              title: "Suicidal ideation, plan, and attempt among men who have sex with men in Nepal.",
              link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10664887/"
            },
            {
              title: "Prevalence of chemsex and associated factors among gay, bisexual, and other men who have sex with men in Nepal: findings from an online national survey.",
              link: "https://doi.org/10.1038/s41598-025-92449-z"
            }
          ]
        }
      ]
    }
  ];

  return (
    <SolutionStageTemplate
      stageId="test"
      stageNumber="2"
      stageName="TEST"
      colorClass="text-secondary-blue"
      badgeBgClass="bg-secondary-blue/10"
      borderClass="border-secondary-blue/20"
      subSections={subSections}
    />
  );
}