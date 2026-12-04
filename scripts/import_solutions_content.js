/**
 * One-time import of the website's built-in Scale / Test / Innovate projects
 * (lib/solution-content.json) into solutions_projects, so they can be edited in the
 * admin portal. Projects whose slug already exists are left untouched.
 *
 *   DATABASE_URL=... npm run db:import:solutions
 */
const { Pool } = require('pg');
const projects = require('../lib/solution-content.json');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('Set DATABASE_URL to the database you want to import into.');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString) ? false : { rejectUnauthorized: false },
});

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const done = await client.query(
      "SELECT 1 FROM site_settings WHERE setting_key = 'solutions_content_imported'"
    );
    if (done.rows.length > 0) {
      // Running again would bring back projects that were deleted in the admin portal
      console.log('Already imported. Nothing to do.');
      await client.query('ROLLBACK');
      return;
    }

    await client.query(
      "ALTER TABLE solutions_projects ADD COLUMN IF NOT EXISTS sections_json JSONB NOT NULL DEFAULT '[]'::jsonb"
    );

    let added = 0;
    for (const [index, p] of projects.entries()) {
      const res = await client.query(
        `INSERT INTO solutions_projects
          (slug, stage_id, sub_section_id, sub_section_title, title, subtitle, badge, description,
           image_url, link_text, link_url, publications_json, sections_json, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, '', '', $7, $8, $9, $10, $11, $12)
         ON CONFLICT (slug) DO NOTHING`,
        [
          p.slug,
          p.stage_id,
          p.sub_section_id || null,
          p.sub_section_title || null,
          p.title,
          p.subtitle,
          p.image_url,
          p.link_text,
          p.link_url,
          JSON.stringify(p.publications),
          JSON.stringify(p.sections),
          // Negative so they stay above projects that were posted before the import
          index - projects.length,
        ]
      );
      added += res.rowCount;
    }

    await client.query(
      `INSERT INTO site_settings (setting_key, setting_value) VALUES ('solutions_content_imported', 'true')
       ON CONFLICT (setting_key) DO NOTHING`
    );
    await client.query('COMMIT');
    console.log(`Imported ${added} of ${projects.length} projects.`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
