CREATE TABLE IF NOT EXISTS support_venues (
  id bigserial PRIMARY KEY,
  slug text UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  name text NOT NULL,
  region_label text NOT NULL,
  latitude numeric(8,5) NOT NULL CHECK (latitude BETWEEN 5 AND 21),
  longitude numeric(8,5) NOT NULL CHECK (longitude BETWEEN 96.5 AND 106.5),
  official_url text NOT NULL CHECK (official_url ~ '^https://'),
  support_url text CHECK (support_url IS NULL OR support_url ~ '^https://'),
  support_label text,
  support_verified boolean NOT NULL DEFAULT false,
  external_product_url text CHECK (external_product_url IS NULL OR external_product_url ~ '^https://'),
  external_product_label text,
  image_path text,
  image_author text,
  image_license text,
  image_source_url text CHECK (image_source_url IS NULL OR image_source_url ~ '^https://'),
  independence_notice text NOT NULL DEFAULT 'รายการอิสระ ไม่ได้เป็นตัวแทนหรือพันธมิตรของสวนสัตว์',
  is_published boolean NOT NULL DEFAULT true,
  created_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (support_url IS NOT NULL OR support_verified = false),
  CHECK (image_path IS NULL OR (image_author IS NOT NULL AND image_license IS NOT NULL AND image_source_url IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS support_venue_audit (
  id bigserial PRIMARY KEY,
  support_venue_id bigint NOT NULL REFERENCES support_venues(id) ON DELETE CASCADE,
  curator_id text NOT NULL,
  action text NOT NULL CHECK (action IN ('create', 'approve_suggestion')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS support_venues_published_idx ON support_venues(is_published, name);
CREATE INDEX IF NOT EXISTS support_venue_audit_venue_idx ON support_venue_audit(support_venue_id, created_at);

INSERT INTO support_venues (
  slug, name, region_label, latitude, longitude, official_url,
  support_url, support_label, support_verified,
  external_product_url, external_product_label,
  image_path, image_author, image_license, image_source_url,
  created_by
) VALUES (
  'khao-kheow', 'สวนสัตว์เปิดเขาเขียว', 'ชลบุรี', 13.21400, 101.05600,
  'https://khaokheow.zoothailand.org/',
  NULL, NULL, false,
  NULL, NULL,
  NULL, NULL, NULL, NULL,
  'seed'
) ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS support_link_suggestions (
  id bigserial PRIMARY KEY,
  support_venue_id bigint NOT NULL REFERENCES support_venues(id) ON DELETE CASCADE,
  suggested_url text NOT NULL CHECK (suggested_url ~ '^https://'),
  normalized_url text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (support_venue_id, normalized_url)
);

CREATE INDEX IF NOT EXISTS support_link_suggestions_pending_idx
  ON support_link_suggestions(status, created_at);

