/**
 * Seed: Pipeline-stage solution projects.
 *
 * The public /solutions/pipeline page used to hardcode these three projects in JSX,
 * so the admin portal's "Pipeline" filter showed "No projects found". This moves them
 * into solutions_projects (stage_id = 'pipeline'); the page now reads them from the API.
 *
 * Idempotent: ON CONFLICT (slug) DO NOTHING, so re-running never overwrites edits
 * made later in the admin portal.
 *
 * Usage:  DATABASE_URL=postgresql://... npm run db:seed:pipeline
 */
const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  console.error('[Seed] DATABASE_URL is not set. Example:\n  DATABASE_URL="postgresql://user:pass@host:5432/postgres" npm run db:seed:pipeline');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Slugs match the former hardcoded ids so existing #anchors keep working.
// Paragraphs are separated by a blank line; the public template splits on "\n\n".
const PIPELINE_PROJECTS = [
  {
    slug: 'school-mental-health',
    title: 'Nurse-led mental health support for public schools',
    description:
      "Nearly half of all lifetime mental health conditions take root before adulthood, and in Nepal, nearly 7 million children are sitting in a classroom every school day. We are working with the government to position school nurses as the first line of mental health support for students, teachers, and parents. This solution hasn't been piloted yet. It is still in its earliest stage, preparing to co-design with schools, nurses and families before we move ahead building the evidence needed to reach national scale.",
    sort_order: 1,
  },
  {
    slug: 'ai-supportive-supervision',
    title: 'AI-assisted supportive supervision for non-specialist health workers',
    description:
      'Nepal has widened access to mental health care by training non-specialists to deliver it. It is evident that the health workers and communities doing this work refer to ongoing supportive supervision as one of the conditions that make it work. Right now that means a supervisor observing a session, reviewing a recording, or debriefing afterwards with one worker at a time. It works. But as more workers are trained, both the reach and the consistency of that supervision remain unaddressed. We are designing and testing an AI-assisted supportive supervision model so non-specialists can rehearse difficult cases and get feedback whenever they need it, with their human supervisor still in the loop. It is designed to run on open models that could be owned outright, so one more worker practicing costs almost nothing. The pilot starts this year: first co-designing the tool with the non-specialists and field experts using human centered design, then testing whether it is safe, acceptable, and feasible in routine practice.',
    sort_order: 2,
  },
  {
    slug: 'climate-change-health',
    title: 'Addressing the intersection of climate change and health',
    description: [
      'Nepal ranks 10th globally in historical climate disaster impacts (Eckstein et al., 2019). While physical infrastructure and direct health impact dominate the narrative, extreme weather events can also escalate mental health issues and increase the risk of violence.',
      'Our working proposal aims to explore how extreme weather events can increase domestic violence and affect mental health, and develop a brief family support program for families affected by these intersecting challenges. We will work with communities to design the program and test whether it is practical and helpful for families experiencing domestic violence after extreme weather events.',
    ].join('\n\n'),
    sort_order: 3,
  },
];

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Make sure the Pipeline category exists (normally created by /api/solutions/categories).
    await client.query(`
      CREATE TABLE IF NOT EXISTS solutions_categories (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(100) UNIQUE NOT NULL,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`
      INSERT INTO solutions_categories (slug, name, description, sort_order)
      VALUES ('pipeline', 'Pipeline', 'Upcoming initiatives and research proposals in development', 4)
      ON CONFLICT (slug) DO NOTHING;
    `);

    let inserted = 0;
    for (const p of PIPELINE_PROJECTS) {
      const res = await client.query(
        `INSERT INTO solutions_projects
           (slug, stage_id, title, subtitle, badge, description, image_url, publications_json, sort_order, is_active)
         VALUES ($1, 'pipeline', $2, '', '', $3, NULL, '[]'::jsonb, $4, true)
         ON CONFLICT (slug) DO NOTHING
         RETURNING id`,
        [p.slug, p.title, p.description, p.sort_order]
      );
      if (res.rowCount) {
        inserted++;
        console.log(`[Seed] + ${p.slug} (id ${res.rows[0].id})`);
      } else {
        console.log(`[Seed] = ${p.slug} already exists, left unchanged`);
      }
    }

    await client.query('COMMIT');

    const check = await client.query(
      `SELECT id, slug, stage_id, is_active FROM solutions_projects WHERE LOWER(stage_id) = 'pipeline' ORDER BY sort_order, id`
    );
    console.log(`[Seed] Done. Inserted ${inserted}. Pipeline projects now in DB:`);
    console.table(check.rows);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Seed] Failed, rolled back:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

run();
