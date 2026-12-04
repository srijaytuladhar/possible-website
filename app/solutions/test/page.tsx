"use client";

import SolutionStageTemplate from "@/components/SolutionStageTemplate";

// Project content lives in lib/solution-content.json and the admin portal.
const TABS = [
  { id: "tested-and-ready-for-scale", label: "Evidence built, ready for adoption" },
  { id: "designed-to-test", label: "Designed to test" },
];

export default function TestPage() {
  return (
    <SolutionStageTemplate
      stageId="test"
      stageName="TEST"
      colorClass="text-secondary-blue"
      tabs={TABS}
    />
  );
}
