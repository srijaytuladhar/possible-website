"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import VacancyCard from "@/components/VacancyCard";
import type { Vacancy } from "@/lib/vacancies";
import { ArrowLeft } from "lucide-react";

export default function TraineeshipApprenticeshipPage() {
  const [opportunities, setOpportunities] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/work-with-us?section_type=traineeship')
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success && Array.isArray(data.items)) {
          setOpportunities(data.items);
        }
      })
      .catch((err) => {
        console.error('Error fetching traineeship opportunities:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-4xl w-full px-6 sm:px-8 py-16 flex flex-col flex-1 space-y-12 animate-in fade-in duration-300">
      {/* Back Link */}
      <Link
        href="/get-involved/work-with-us"
        className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary-pink text-white shadow-sm hover:bg-primary-pink/90 hover:scale-105 transition-all shrink-0 cursor-pointer"
        aria-label="Back to Careers"
      >
        <ArrowLeft className="h-5 w-5 stroke-[2.5]" />
      </Link>

      {/* Page Header */}
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-blue/10 px-3.5 py-1 text-[13px] font-medium text-secondary-blue uppercase tracking-wider">
          Professional Training
        </span>
        <h1 className="h1-hero text-zinc-950 uppercase tracking-wide">
          Traineeship &amp; Apprenticeship 
        </h1>
      </div>

      {/* Opportunities List or Fallback Block */}
      {!loading && opportunities.length > 0 ? (
        <div className="space-y-16 divide-y divide-zinc-200 [&>*+*]:pt-16">
          {opportunities.map((opp) => (
            <VacancyCard key={opp.id} vacancy={opp} />
          ))}
        </div>
      ) : (
        <div className="p-12 bg-zinc-50 border border-zinc-200/60 rounded-3xl text-center space-y-3">
          <p className="text-[20px] font-medium text-zinc-500">
            No any vacancy
          </p>
        </div>
      )}
    </div>
  );
}
