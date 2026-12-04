"use client";

import SolutionStageTemplate from "@/components/SolutionStageTemplate";

// Project content lives in lib/solution-content.json and the admin portal.
export default function ScalePage() {
  return (
    <SolutionStageTemplate
      stageId="scale"
      stageName="SCALE"
      colorClass="text-accent-purple"
    />
  );
}
