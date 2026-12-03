import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { jsonResponse, errorResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(req: NextRequest) {
  try {
    const auth = getAuthUser(req);
    const isSuperAdmin = auth?.role === 'SUPER_ADMIN';

    const queries: Promise<any>[] = [
      query('SELECT count(*) as total, count(*) FILTER (WHERE is_published = true) as published FROM news_articles'),
      query('SELECT count(*) as total, count(*) FILTER (WHERE category = \'us_board\') as us_board, count(*) FILTER (WHERE category = \'nepal_board\') as nepal_board, count(*) FILTER (WHERE category = \'team_member\') as staff, count(*) FILTER (WHERE category = \'advisor\') as advisors FROM team_members'),
      query('SELECT count(*) as total, count(*) FILTER (WHERE category = \'impact-reports\') as impact_reports, count(*) FILTER (WHERE category = \'research-papers\') as research_papers, count(*) FILTER (WHERE category = \'research-briefs\') as research_briefs, count(*) FILTER (WHERE category = \'financial-reports\') as financial_reports FROM publications'),
      query('SELECT count(*) as total, count(*) FILTER (WHERE stage_id = \'scale\') as scale, count(*) FILTER (WHERE stage_id = \'test\') as test, count(*) FILTER (WHERE stage_id = \'innovate\') as innovate, count(*) FILTER (WHERE stage_id = \'pipeline\') as pipeline FROM solutions_projects'),
      query('SELECT id, title, category, published_date, is_published FROM news_articles ORDER BY published_date DESC LIMIT 5'),
      query('SELECT count(*) as total, count(*) FILTER (WHERE is_active = true) as active FROM collaborators'),
      query('SELECT count(*) as total, count(*) FILTER (WHERE is_published = true) as published FROM work_with_us_items'),
      query('SELECT count(*) as total, count(*) FILTER (WHERE is_active = true) as active FROM admin_users'),
    ];

    // Gated modules: indexes 8-11 are always present (null when the role lacks access)
    const canViewQueries = hasPermission(auth?.role, 'QUERIES', 'view');
    const canViewDonations = hasPermission(auth?.role, 'DONATIONS', 'view');
    const none = Promise.resolve(null);
    queries.push(
      canViewQueries ? query('SELECT count(*) as total, count(*) FILTER (WHERE status = \'NEW\') as new_count FROM contact_inquiries') : none,
      isSuperAdmin ? query('SELECT count(*) as total FROM newsletter_subscribers WHERE is_active = true') : none,
      canViewDonations ? query('SELECT count(*) as total, COALESCE(SUM(amount), 0) as total_amount FROM donations WHERE status = \'COMPLETED\'') : none,
      canViewQueries ? query('SELECT id, name, email, subject, status, created_at FROM contact_inquiries ORDER BY created_at DESC LIMIT 5') : none
    );

    const results = await Promise.all(queries);
    const articlesRes = results[0];
    const teamRes = results[1];
    const pubsRes = results[2];
    const solutionsRes = results[3];
    const recentArticles = results[4];
    const collaboratorsRes = results[5];
    const wwuRes = results[6];
    const usersRes = results[7];

    const contactsRes = results[8];
    const subscribersRes = results[9];
    const donationsRes = results[10];
    const recentContacts = results[11];

    return jsonResponse({
      success: true,
      stats: {
        articles: {
          total: parseInt(articlesRes.rows[0].total, 10),
          published: parseInt(articlesRes.rows[0].published, 10),
        },
        collaborators: {
          total: parseInt(collaboratorsRes.rows[0].total, 10),
          active: parseInt(collaboratorsRes.rows[0].active, 10),
        },
        workWithUs: {
          total: parseInt(wwuRes.rows[0].total, 10),
          published: parseInt(wwuRes.rows[0].published, 10),
        },
        users: {
          total: parseInt(usersRes.rows[0].total, 10),
          active: parseInt(usersRes.rows[0].active, 10),
        },
        team: {
          total: parseInt(teamRes.rows[0].total, 10),
          usBoard: parseInt(teamRes.rows[0].us_board, 10),
          nepalBoard: parseInt(teamRes.rows[0].nepal_board, 10),
          staff: parseInt(teamRes.rows[0].staff, 10),
          advisors: parseInt(teamRes.rows[0].advisors, 10),
        },

        publications: {
          total: parseInt(pubsRes.rows[0].total, 10),
          impactReports: parseInt(pubsRes.rows[0].impact_reports, 10),
          researchPapers: parseInt(pubsRes.rows[0].research_papers, 10),
          researchBriefs: parseInt(pubsRes.rows[0].research_briefs, 10),
          financialReports: parseInt(pubsRes.rows[0].financial_reports, 10),
        },
        solutions: {
          total: parseInt(solutionsRes.rows[0].total, 10),
          scale: parseInt(solutionsRes.rows[0].scale, 10),
          test: parseInt(solutionsRes.rows[0].test, 10),
          innovate: parseInt(solutionsRes.rows[0].innovate, 10),
          pipeline: parseInt(solutionsRes.rows[0].pipeline, 10),
        },
        contacts: contactsRes ? {
          total: parseInt(contactsRes.rows[0].total, 10),
          newCount: parseInt(contactsRes.rows[0].new_count, 10),
        } : null,
        subscribers: subscribersRes ? {
          total: parseInt(subscribersRes.rows[0].total, 10),
        } : null,
        donations: donationsRes ? {
          totalCount: parseInt(donationsRes.rows[0].total, 10),
          totalAmount: parseFloat(donationsRes.rows[0].total_amount),
        } : null,
        recentContacts: recentContacts ? recentContacts.rows : [],
        recentArticles: recentArticles.rows,
      },
    });
  } catch (error: any) {
    console.error('Stats error:', error);
    return errorResponse(error.message || 'Server error', 500);
  }
}
