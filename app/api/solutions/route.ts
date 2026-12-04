import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { ensureSolutionsSchema, cleanSections } from '@/lib/solutions-db';
import { getAuthUser, canWriteContent } from '@/lib/auth';
import { jsonResponse, errorResponse, unauthorizedResponse, forbiddenResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

// GET solutions
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const stage = searchParams.get('stage');

    let sql = 'SELECT * FROM solutions_projects WHERE is_active = true';
    const params: any[] = [];

    if (stage && stage !== 'all') {
      params.push(stage);
      sql += ` AND LOWER(stage_id) = LOWER($${params.length})`;
    }

    sql += ' ORDER BY sort_order ASC, created_at ASC';

    const res = await query(sql, params);
    // Set by scripts/import_solutions_content.js: the database now holds every project
    const flag = await query("SELECT 1 FROM site_settings WHERE setting_key = 'solutions_content_imported'");

    return jsonResponse({
      success: true,
      managed: flag.rows.length > 0,
      solutions: res.rows,
    });
  } catch (error: any) {
    return errorResponse(error.message || 'Server error', 500);
  }
}

// POST create solution
export async function POST(req: NextRequest) {
  const auth = getAuthUser(req);
  if (!auth) {
    return unauthorizedResponse();
  }
  if (!canWriteContent(auth.role)) {
    return forbiddenResponse('Read-only users cannot create solutions');
  }


  try {
    const body = await req.json();
    const {
      title,
      slug,
      stage_id,
      subtitle,
      badge,
      description,
      image_url,
      link_text,
      link_url,
      publications,
      sort_order,
      sub_section_id,
      sub_section_title,
      sections,
    } = body;

    // Stage values are category slugs ('scale', 'test', ...). Normalise so filters and
    // the public stage pages always match regardless of casing/whitespace sent by a client.
    const cleanStage = typeof stage_id === 'string' ? stage_id.trim().toLowerCase() : '';

    const sectionList = cleanSections(sections) ?? [];
    if (!title || !cleanStage || (!description && sectionList.length === 0)) {
      return errorResponse('Title, stage, and at least one content section are required', 400);
    }

    const cleanSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now();

    await ensureSolutionsSchema();
    const res = await query(
      `INSERT INTO solutions_projects 
      (title, slug, stage_id, subtitle, badge, description, image_url, link_text, link_url, publications_json, sort_order, sub_section_id, sub_section_title, sections_json)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, COALESCE($11, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM solutions_projects)), $12, $13, $14)
      RETURNING *`,
      [
        title,
        cleanSlug,
        cleanStage,
        subtitle || '',
        badge || '',
        description || '',
        image_url || '/baby.jpg',
        link_text || '',
        link_url || '',
        JSON.stringify(publications || []),
        sort_order,
        sub_section_id ? String(sub_section_id).trim() : null,
        sub_section_title ? String(sub_section_title).trim() : null,
        JSON.stringify(sectionList),
      ]
    );

    return jsonResponse({
      success: true,
      message: 'Solution project created successfully',
      solution: res.rows[0],
    }, 201);
  } catch (error: any) {
    return errorResponse(error.message || 'Server error', 500);
  }
}
