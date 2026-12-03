"use client";

import React from "react";
import SolutionStageTemplate from "@/components/SolutionStageTemplate";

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

  return (
    <SolutionStageTemplate
      stageId="pipeline"
      stageNumber="4"
      stageName="PIPELINE"
      colorClass="text-amber-600"
      badgeBgClass="bg-amber-100 text-amber-800"
      borderClass="border-amber-500/20"
      projects={[]}
      introText={introText}
    />
  );
}