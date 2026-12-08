# Oak Wildlife Exhibit — PERN source

This private repository is the editable source for collaboration. The live Render setup remains separate. This baseline contains the verified exhibition map and six stories; the member-submission, shop and camera features are being worked on separately and are not in this baseline.

| Directory | Purpose |
| --- | --- |
| `client/` | React, map and exhibit detail UI |
| `server/` | Express routes and PostgreSQL queries |
| `db/` | Schema, seed and dataset migrations |
| `public/images/` | Referenced exhibit images and map artwork |
| `scripts/` | Database initialization and checks |

## Run locally

Use Node.js 22 or later and a new, empty PostgreSQL database for this project. Set `DATABASE_URL` to your **local development database** in your shell. Do not reuse production credentials or commit your database URL.

```sh
npm ci
npm run db:init
npm run build
npm start
```

Open `http://localhost:4192/`. In another terminal, run `npm test` while the server is running. The initialization is intended for a fresh project database and skips an already initialized six-story database.

## Exhibit documentation and attribution

# Teacher Oak PERN exhibition preview · C7 geography

A small presentation build with one traceable data path:

`click a place -> React route -> Express API -> PostgreSQL -> side panel -> close and restore focus`

This is a fictional exhibition route over coarse geographic context, not a real zoo map and not a wildlife-location guide. The entry uses Natural Earth 1:10m shaded relief and Admin 0 boundaries to distinguish Thailand, land, and coast at a broad scale. All six public-place anchors are projected from the same C7 map bounds; display labels may be offset with a short leader, but the small origin mark stays at the projected park, island, lake, beach, or protected-area coordinate. No wildlife occurrence coordinates are used.

## Visitor routes in this release

- `/` redirects to `/preview/exhibit/` so the six-stop, two-zone exhibition is the only visitor entry.
- `/preview/exhibit/` and `/preview/exhibit/exhibits/:slug` are the map and direct exhibit routes.
- `/preview/` (the experiment hub) and `/preview/play/` (the retired decision-game prototype) deliberately return `404` and are not included as visitor experiences.
- `/api/exhibits` and `/api/exhibits/:slug` remain PostgreSQL-backed Express endpoints.

The previous static Site and all historical working folders remain untouched. This release changes routing only; it does not delete project history.

## Project map

- `client/src/App.jsx` - six projected stations, A/B category semantics, fallback directory, `/exhibits/:slug` routing, panel and route-aware focus return
- `client/src/mapProjection.js` - shared map bounds, public-place anchors, display offsets, and border projection
- `client/src/styles.css` - full-height relief-atlas composition, side panel, and narrow layout
- `server/index.js` - Express API and production React hosting
- `server/db.js` - PostgreSQL queries; a slug is always passed as parameter `$1`
- `db/schema.sql`, `db/seed.sql`, and migrations `002`–`004` - two tables, six reviewed stops, source corrections, and the two scoped C6 fact strips
- `public/images` - Natural Earth context plus credited real photographs used in detail panels
- `scripts/smoke-runtime.mjs` - dependency-free HTTP smoke for the entry, deep link, built assets, and API contract

## Run the presentation build

Use Node.js 22 or newer. This source-only candidate was built and smoke-tested with Node.js 24.15.0.

Load a fresh isolated PostgreSQL database in this order: `db/schema.sql`, `db/seed.sql`, `db/002_dark_beach_source.sql`, `db/003_macaque_food.sql`, and `db/004_c6_exhibit_facts.sql`.

```powershell
$env:DATABASE_URL='postgresql://oak_dev@127.0.0.1:55432/oak_zoo_c7_geography'
$env:PORT='45187'
npm run build
npm start
```

Open `http://127.0.0.1:45187/`; the server redirects to the exhibition.

## API and tests

- `GET /api/exhibits`
- `GET /api/exhibits/:slug` (parameterized SQL, `404` for an unknown slug)

With the production server running:

```powershell
$env:TEST_BASE_URL='http://127.0.0.1:45187'
npm test
```

`npm test` uses only Node built-ins. With PostgreSQL connected it requires the API to return exactly six exhibits. To exercise the documented database-failure contract on a machine without PostgreSQL, run:

```powershell
$env:ALLOW_API_UNAVAILABLE='1'
$env:TEST_BASE_URL='http://127.0.0.1:45187'
npm test
```

The bounded Chrome screenshots, projection assertions, focus traces, responsive checks, and reduced-motion evidence are distributed separately from this runtime archive in Library file `libfile_fde3_f-4087611720048191991bdc73e9d48b21_985c9f29ea4c819182f022ade1d4571a`. They are not required by `npm test` and do not add browser tooling to production dependencies.

The relief image is derived from Natural Earth 1:10m raster data; country boundaries use the matching Natural Earth Admin 0 line set. Natural Earth publishes these datasets in the public domain. `evidence-c7/PUBLIC-ANCHORS.md` records the six public-place sources and the exact C7 projection bounds.

## Presentation limitation

The existing ChatGPT Site is static and cannot truthfully demonstrate Express and PostgreSQL. It must not be replaced by this package until an approved HTTPS Node + PostgreSQL host exists. After that host is verified, the Site can contain only a canonical redirect/link to the hosted `/preview/exhibit/`; it must not pretend to run the API itself. Automated and visible-browser checks pass the bounded interaction and geometry scope, but a five-second unprompted human comprehension check has not been run: **UNTESTED**.
