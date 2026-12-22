import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDbPool } from './_db';

interface ProblemRow {
  id: string;
  problem_code: string;
  title: string;
  description: string;
  niche: string;
  platform: string;
  severity_score: number;
  build_scope: string;
  monetization_estimate: string;
  problem_breakdown: string;
  why_it_matters: string;
  target_audience: string;
  willingness_to_pay: string;
  wtp_basis: 'hypothesis' | 'research_backed';
  wtp_citation_url: string | null;
  suggested_mvp_angle: string;
  evidence_status: 'verified' | 'unverified' | 'illustrative';
  upvote_count: number;
  created_at: Date;
  updated_at: Date;
}

interface SourceRow {
  id: string;
  problem_id: string;
  platform: string;
  source_url: string;
  source_title: string | null;
  original_quote: string | null;
  published_at: Date | null;
  verification_status: 'verified' | 'unverified' | 'illustrative';
  verified_at: Date | null;
  created_at: Date;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const pool = getDbPool();
    const { rows: problemRows } = await pool.query<ProblemRow>(
      `SELECT
        id, problem_code, title, description, niche, platform,
        severity_score, build_scope, monetization_estimate,
        problem_breakdown, why_it_matters, target_audience,
        willingness_to_pay, wtp_basis, wtp_citation_url,
        suggested_mvp_angle, evidence_status, upvote_count,
        created_at, updated_at
      FROM problems
      ORDER BY severity_score DESC, problem_code ASC
      LIMIT 250`
    );

    const { rows: sourceRows } = await pool.query<SourceRow>(
      `SELECT
        id, problem_id, platform, source_url, source_title,
        original_quote, published_at, verification_status, verified_at, created_at
      FROM problem_sources
      ORDER BY published_at DESC NULLS LAST, id ASC`
    );

    const sourcesByProblem = new Map<string, SourceRow[]>();
    for (const src of sourceRows) {
      const list = sourcesByProblem.get(src.problem_id) ?? [];
      list.push(src);
      sourcesByProblem.set(src.problem_id, list);
    }

    const problems = problemRows.map((row) => {
      const srcs = (sourcesByProblem.get(row.id) ?? []).map((s) => ({
        id: Number(s.id),
        platform: s.platform,
        source_url: s.source_url,
        source_title: s.source_title ?? undefined,
        original_quote: s.original_quote ?? undefined,
        published_at: s.published_at ? s.published_at.toISOString() : undefined,
        verification_status: s.verification_status,
        verified_at: s.verified_at ? s.verified_at.toISOString() : undefined,
      }));
      const primary = srcs.find((s) => s.verification_status === 'verified') ?? srcs[0];

      return {
        id: row.problem_code,
        db_id: Number(row.id),
        problem_code: row.problem_code,
        title: row.title,
        summary: row.description,
        fullDescription: row.problem_breakdown,
        whyItMatters: row.why_it_matters,
        niche: row.niche,
        source: row.platform,
        difficulty: row.build_scope,
        monetization: row.monetization_estimate,
        severity: Number(row.severity_score),
        upvotes: Number(row.upvote_count),
        targetAudience: row.target_audience,
        willingnessToPay: row.willingness_to_pay,
        wtp_basis: row.wtp_basis,
        wtp_citation_url: row.wtp_citation_url ?? undefined,
        mvpIdea: row.suggested_mvp_angle,
        evidence_status:
          row.evidence_status === 'unverified' ? 'needs_verification' : row.evidence_status,
        source_count: srcs.length,
        sources: srcs,
        source_platform: primary?.platform,
        source_url: primary?.source_url,
        source_title: primary?.source_title,
        original_quote: primary?.original_quote,
        published_at: primary?.published_at,
        verified_at: primary?.verified_at,
        createdAt: row.created_at.toISOString(),
        updatedAt: row.updated_at.toISOString(),
      };
    });

    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120');
    return res.status(200).json({ problems });
  } catch (error) {
    console.error('GET /api/problems failed:', error instanceof Error ? error.message : 'unknown');
    return res.status(500).json({ error: 'Unable to load problem briefs.' });
  }
}
