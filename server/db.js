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

export async function listSupportVenues() {
  const { rows } = await pool.query(`
    SELECT id, slug, name, region_label,
           latitude::float8 AS latitude, longitude::float8 AS longitude,
           official_url, support_url, support_label, support_verified,
           external_product_url, external_product_label,
           image_path, image_author, image_license, image_source_url,
           independence_notice,
           COALESCE((SELECT json_agg(json_build_object('url', s.suggested_url) ORDER BY s.id)
                     FROM support_link_suggestions s
                     WHERE s.support_venue_id = support_venues.id AND s.status = 'approved'), '[]') AS approved_suggestions
    FROM support_venues
    WHERE is_published = true
    ORDER BY name
  `);
  return rows;
}

export async function listPendingSuggestions() {
  const { rows } = await pool.query(`
    SELECT s.id, s.suggested_url, s.created_at, v.slug AS venue_slug, v.name AS venue_name
    FROM support_link_suggestions s
    JOIN support_venues v ON v.id = s.support_venue_id
    WHERE s.status = 'pending'
    ORDER BY s.created_at
  `);
  return rows;
}

export async function approveSuggestion(id, curatorId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(`
      UPDATE support_link_suggestions SET status = 'approved'
      WHERE id = $1 AND status = 'pending'
      RETURNING id, support_venue_id, suggested_url, status
    `, [id]);
    if (!rows[0]) {
      await client.query('ROLLBACK');
      return null;
    }
    await client.query(`
      INSERT INTO support_venue_audit (support_venue_id, curator_id, action)
      VALUES ($1, $2, 'approve_suggestion')
    `, [rows[0].support_venue_id, curatorId]);
    await client.query('COMMIT');
    return rows[0];
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function createSupportVenue(input, curatorId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [venue] } = await client.query(`
      INSERT INTO support_venues (
        slug, name, region_label, latitude, longitude, official_url,
        support_url, support_label, support_verified,
        external_product_url, external_product_label,
        image_path, image_author, image_license, image_source_url,
        independence_notice, created_by
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9,
        $10, $11,
        $12, $13, $14, $15,
        $16, $17
      )
      RETURNING id, slug, name, region_label,
                latitude::float8 AS latitude, longitude::float8 AS longitude,
                official_url, support_url, support_label, support_verified,
                external_product_url, external_product_label,
                image_path, image_author, image_license, image_source_url,
                independence_notice
    `, [
      input.slug, input.name, input.region_label, input.latitude, input.longitude, input.official_url,
      input.support_url, input.support_label, input.support_verified,
      input.external_product_url, input.external_product_label,
      input.image_path, input.image_author, input.image_license, input.image_source_url,
      input.independence_notice, curatorId,
    ]);
    await client.query(`
      INSERT INTO support_venue_audit (support_venue_id, curator_id, action)
      VALUES ($1, $2, 'create')
    `, [venue.id, curatorId]);
    await client.query('COMMIT');
    return venue;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function createLinkSuggestion(venueId, suggestedUrl, normalizedUrl) {
  const { rows } = await pool.query(`
    INSERT INTO support_link_suggestions (support_venue_id, suggested_url, normalized_url)
    SELECT id, $2, $3 FROM support_venues WHERE id = $1 AND is_published = true
    ON CONFLICT (support_venue_id, normalized_url) DO NOTHING
    RETURNING id, status
  `, [venueId, suggestedUrl, normalizedUrl]);
  return rows[0] ?? null;
}

