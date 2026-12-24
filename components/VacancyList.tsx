import Link from "next/link";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { Vacancy, vacancyPath } from "@/lib/vacancies";

/** One short row per vacancy; the button opens the full announcement on its own page */
export default function VacancyList({ vacancies }: { vacancies: Vacancy[] }) {
  return (
    <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
      {vacancies.map((vacancy) => (
        <li key={vacancy.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6">
          <div className="space-y-2 min-w-0">
            <h2 className="text-lg sm:text-xl font-normal uppercase text-zinc-950">{vacancy.title}</h2>
            {(vacancy.location || vacancy.deadline) && (
              <div className="flex flex-wrap items-center gap-4 text-sm font-light text-zinc-500">
                {vacancy.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-zinc-400" />
                    {vacancy.location}
                  </span>
                )}
                {vacancy.deadline && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-zinc-400" />
                    Deadline: {vacancy.deadline}
                  </span>
                )}
              </div>
            )}
          </div>
          <Link
            href={vacancyPath(vacancy)}
            className="inline-flex shrink-0 self-start sm:self-center items-center gap-2 rounded-full bg-primary-pink px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-pink/90 transition-colors group"
            aria-label={`View details of ${vacancy.title}`}
          >
            View details
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
