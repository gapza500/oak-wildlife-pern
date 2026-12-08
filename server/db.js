import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});

export async function listExhibits() {
  const { rows } = await pool.query(`
    SELECT e.slug, e.zone, e.title, e.short_label, e.question,
           e.image_path, e.image_alt, e.map_region, e.sort_order,
           COALESCE(json_agg(json_build_object(
             'label', s.label, 'url', s.url, 'photographer', s.photographer,
             'license', s.license, 'location_note', s.location_note,
             'alterations', s.alterations
           ) ORDER BY s.id) FILTER (WHERE s.id IS NOT NULL), '[]') AS sources
    FROM exhibits e
    LEFT JOIN exhibit_sources s ON s.exhibit_id = e.id
    GROUP BY e.id
    ORDER BY e.sort_order
  `);
  return rows;
}

export async function getExhibit(slug) {
  // Slug is always parameterized; route input is never interpolated into SQL.
  const { rows } = await pool.query(`
    SELECT e.slug, e.zone, e.title, e.short_label, e.question, e.story,
           e.action_text, e.evidence_note, e.facts_context, e.display_facts,
           e.image_path, e.image_alt,
           e.map_region, e.sort_order,
           COALESCE(json_agg(json_build_object(
             'label', s.label, 'url', s.url, 'photographer', s.photographer,
             'license', s.license, 'location_note', s.location_note,
             'alterations', s.alterations
           ) ORDER BY s.id) FILTER (WHERE s.id IS NOT NULL), '[]') AS sources
    FROM exhibits e
    LEFT JOIN exhibit_sources s ON s.exhibit_id = e.id
    WHERE e.slug = $1
    GROUP BY e.id
  `, [slug]);
  return rows[0] ?? null;
}
