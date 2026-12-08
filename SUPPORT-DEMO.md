# Support venue + curator demo

This candidate is an additive, local-only follow-up to source SHA-256
`FEF7A3D3BD992C7E2DCDC6EF87AD6BB38795C0143E7B78BC2A68AF2352AF7B98`.
It does not change the deployed site.

## Data model

- `support_venues`: published venue pins and curated links. Khao Kheow is seeded.
- `support_venue_audit`: curator create/approval audit rows.
- `support_link_suggestions`: member-submitted Shopee product URLs. New rows are
  `pending` and are not returned by the public API until a curator approves them.

The migration is `db/005_support_venues.sql`. Existing exhibit tables and all six
existing routes remain unchanged.

## Environment

Use Node 22+, PostgreSQL 17, and these server-only variables:

```text
DATABASE_URL
CURATOR_USERNAME
CURATOR_PASSWORD_HASH
MEMBER_USERNAME
MEMBER_PASSWORD_HASH
SESSION_SECRET          # at least 32 characters
HOST                    # 127.0.0.1 for this demo
PORT
UPLOAD_DIR              # optional, defaults to var/support-images
```

Generate either scrypt password hash with `CURATOR_PASSWORD` set temporarily and
run `npm run auth:hash`. Do not commit plaintext passwords or hashes from a real
deployment.

## Run

```powershell
npm install
$env:DATABASE_URL='postgresql://...'
npm run db:init
npm run build
npm start
```

- Public exhibition: `/preview/exhibit/`
- Curator login: `/preview/exhibit/curator`
- Public read: `GET /api/support-venues`
- Member login: `POST /api/member/login`
- Pending suggestion: `POST /api/support-venues/:id/suggestions`
- Curator list/approval: `GET /api/curator/suggestions`,
  `POST /api/curator/suggestions/:id/approve`

## Security boundary

- There is no public registration. Member and curator identities are independently
  environment-seeded.
- Signed sessions expire after one hour; cookies are HttpOnly, SameSite=Strict,
  and Secure on hosted HTTPS.
- All writes require the correct role and CSRF token. Basic IP rate limiting is
  in memory and should be replaced with a shared store for multi-instance hosting.
- Suggestions accept only full `https://shopee.co.th` product URLs. Both
  `/product/{shop}/{item}` and `...-i.{shop}.{item}` normalize to one canonical
  URL; queries/fragments are discarded. Store URLs, short links, and unrelated
  hosts are rejected. The server never fetches submitted URLs.
- Uploaded PNG/JPEG/WebP images are capped at 2 MB and require author, license,
  and source URL metadata. This demo stores files locally; hosted multi-instance
  production needs managed object storage.

## Acceptance evidence

- Existing runtime smoke: PASS (root, retired-route 404, deep link, assets, six
  PostgreSQL exhibits).
- Support smoke: PASS (12 checks): anonymous denial, member login, pending-only,
  Shopee canonicalization/deduplication, store-URL rejection, curator approval,
  public visibility only after approval, and Chiang Mai persisted in PostgreSQL.
- Server restart: both `khao-kheow` and `chiang-mai` remained present.
- Chrome: support layer, venue card, member login disclosure, and curator login
  rendered successfully on the exact local build.

## Rollback

Stop this candidate and return to the verified parent package. For the isolated
demo database only, remove additive objects in dependency order:

```sql
DROP TABLE IF EXISTS support_link_suggestions;
DROP TABLE IF EXISTS support_venue_audit;
DROP TABLE IF EXISTS support_venues;
```

No rollback command should be run against a shared or production database without
an explicit migration review.

