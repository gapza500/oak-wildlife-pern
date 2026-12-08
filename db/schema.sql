DROP TABLE IF EXISTS exhibit_sources;
DROP TABLE IF EXISTS exhibits;

CREATE TABLE exhibits (
  id bigserial PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  zone text NOT NULL CHECK (zone IN ('wildlife', 'awareness')),
  title text NOT NULL,
  short_label text NOT NULL,
  question text NOT NULL,
  story text NOT NULL,
  action_text text,
  evidence_note text NOT NULL,
  facts_context text,
  display_facts jsonb NOT NULL DEFAULT '[]'::jsonb,
  image_path text NOT NULL,
  image_alt text NOT NULL,
  map_region text NOT NULL,
  sort_order integer UNIQUE NOT NULL
);

CREATE TABLE exhibit_sources (
  id bigserial PRIMARY KEY,
  exhibit_id bigint NOT NULL REFERENCES exhibits(id) ON DELETE CASCADE,
  label text NOT NULL,
  url text NOT NULL,
  photographer text,
  license text,
  location_note text NOT NULL,
  alterations text NOT NULL DEFAULT 'ครอปเพื่อการจัดวาง'
);

CREATE INDEX exhibits_slug_idx ON exhibits(slug);
CREATE INDEX exhibit_sources_exhibit_id_idx ON exhibit_sources(exhibit_id);
