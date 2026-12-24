import { cache } from "react";
import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import VacancyCard from "@/components/VacancyCard";
import { query } from "@/lib/db";
import { Vacancy } from "@/lib/vacancies";

type Props = { params: Promise<{ id: string }> };

// Cached so the metadata and the page share one database read
const getVacancy = cache(async (id: string): Promise<Vacancy | null> => {
  if (!/^\d{1,9}$/.test(id)) return null;
  const res = await query(
    "SELECT * FROM work_with_us_items WHERE id = $1 AND is_published = true AND section_type IN ('job_posting', 'traineeship')",
    [id]
  );
  return res.rows[0] ?? null;
});

/** The title, summary and picture that social networks show for a shared vacancy */
export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const vacancy = await getVacancy((await params).id);
  if (!vacancy) return {};

  const title = vacancy.title;
  const summary = (vacancy.subtitle || vacancy.description).replace(/\s+/g, " ").trim();
  const details = [vacancy.location, vacancy.deadline && `Deadline: ${vacancy.deadline}`].filter(Boolean).join(" · ");
  const description = [details, summary].filter(Boolean).join(" · ").slice(0, 200);
  const images = vacancy.image_url ? [vacancy.image_url] : (await parent).openGraph?.images;

  return {
    title,
    description,
    openGraph: { title, description, images, type: "website", siteName: "Possible Health" },
    twitter: { card: images?.length ? "summary_large_image" : "summary", title, description, images },
  };
}

export default async function VacancyPage({ params }: Props) {
  const vacancy = await getVacancy((await params).id);
  if (!vacancy) notFound();

  const listPath =
    vacancy.section_type === "traineeship"
      ? "/get-involved/work-with-us/traineeship-apprenticeship"
      : "/get-involved/work-with-us/job-postings";

  return (
    <div className="mx-auto max-w-4xl w-full px-6 sm:px-8 py-16 flex flex-col flex-1 space-y-8 animate-in fade-in duration-300">
      <Link
        href={listPath}
        className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary-pink text-white shadow-sm hover:bg-primary-pink/90 hover:scale-105 transition-all shrink-0 cursor-pointer"
        aria-label="Back to all openings"
      >
        <ArrowLeft className="h-5 w-5 stroke-[2.5]" />
      </Link>
      <VacancyCard vacancy={vacancy} standalone />
    </div>
  );
}
