import { getDb } from "@ai-intel/db";
import { sql } from "drizzle-orm";

export interface SourceScoringStatus {
  sourceId: number;
  sourceName: string;
  totalDocuments: number;
  scoredDocuments: number;
  unscoredDocuments: number;
  avgScore: number | null;
  minScore: number | null;
  maxScore: number | null;
}

export async function getScoringStatsBySource(profileId?: number | null): Promise<SourceScoringStatus[]> {
  const db = getDb();
  const profileCondition =
    typeof profileId === "number"
      ? sql`${profileId}`
      : sql`(SELECT id FROM user_profiles WHERE is_active = true ORDER BY id ASC LIMIT 1)`;

  const rows = await db.execute(sql`
    SELECT
      s.id AS source_id,
      s.name AS source_name,
      COUNT(d.id)::int AS total_documents,
      COUNT(ds.id)::int AS scored_documents,
      (COUNT(d.id) - COUNT(ds.id))::int AS unscored_documents,
      ROUND(AVG(ds.score), 1) AS avg_score,
      MIN(ds.score) AS min_score,
      MAX(ds.score) AS max_score
    FROM sources s
    INNER JOIN documents d ON d.source_id = s.id
    LEFT JOIN document_scores ds
      ON ds.document_id = d.id AND ds.profile_id = ${profileCondition}
    WHERE s.is_active = true
    GROUP BY s.id, s.name
    ORDER BY s.name
  `);

  return rows.rows.map((row: Record<string, unknown>) => ({
    sourceId: Number(row.source_id),
    sourceName: String(row.source_name),
    totalDocuments: Number(row.total_documents),
    scoredDocuments: Number(row.scored_documents),
    unscoredDocuments: Number(row.unscored_documents),
    avgScore: row.avg_score != null ? Number(row.avg_score) : null,
    minScore: row.min_score != null ? Number(row.min_score) : null,
    maxScore: row.max_score != null ? Number(row.max_score) : null,
  }));
}
