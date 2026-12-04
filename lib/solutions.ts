import builtInContent from "./solution-content.json";

export interface SolutionSection {
  heading: string;
  /** Plain text. Blank line = new paragraph, "- " = bullet, "1. " = numbered, **bold**. */
  body: string;
}

export interface SolutionPublication {
  title: string;
  link: string;
}

/** Shape shared by the solutions_projects table and lib/solution-content.json */
export interface SolutionRecord {
  id?: number | string;
  slug: string;
  stage_id: string;
  sub_section_id?: string | null;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  sections_json?: SolutionSection[] | null;
  image_url?: string | null;
  link_text?: string | null;
  link_url?: string | null;
  publications_json?: SolutionPublication[] | null;
}

/** The projects that ship with the website, until they are imported into the database. */
export const BUILT_IN_SOLUTIONS: SolutionRecord[] = builtInContent.map(
  ({ sections, publications, ...project }) => ({
    ...project,
    sections_json: sections,
    publications_json: publications,
  })
);
