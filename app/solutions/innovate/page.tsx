"use client";

import SolutionStageTemplate from "@/components/SolutionStageTemplate";

// Project content lives in lib/solution-content.json and the admin portal.
export default function InnovatePage() {
  return (
    <SolutionStageTemplate
      stageId="innovate"
      stageName="INNOVATE"
      colorClass="text-primary-pink"
    />
  );
}
