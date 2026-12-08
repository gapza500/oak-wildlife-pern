# Oak Wildlife Exhibit · Avenzoo PERN

This branch is the editable presentation build: React UI, Express API, and PostgreSQL. The default branch is the earlier exhibit baseline. The separate private deployment repository controls the live Render service; the `render.yaml` in this editable repository is a legacy example and **must not be applied to the live service**.

- [13 migrated pages and limits](AVENZOO-MIGRATION.md)
- [Example environment file](.env.example)
- [Local member → curator → approved Shopee link demo](SUPPORT-DEMO.md)

## Run this branch locally

Use Node.js 22 or later and a disposable local PostgreSQL database named `oak_wildlife`. Clone the presentation branch:

```sh
git clone --branch codex/avenzoo-pern-integration-r1 https://github.com/gapza500/oak-wildlife-pern.git
cd oak-wildlife-pern
cp .env.example .env
```

On PowerShell use `Copy-Item .env.example .env` instead. Set `DATABASE_URL` in that local file to match your local PostgreSQL role and database. Do not use credentials from the hosted site.

```sh
npm ci
node --env-file=.env scripts/init-db.mjs
npm run build
node --env-file=.env server/index.js
```

- Home: http://127.0.0.1:4192/preview/exhibit/home
- Interactive map: http://127.0.0.1:4192/preview/exhibit/
- Animal camera: http://127.0.0.1:4192/preview/exhibit/ar

The example leaves sign-in disabled. For the role demo, follow [SUPPORT-DEMO.md](SUPPORT-DEMO.md) to set distinct local member/curator credentials, password hashes and a session secret. Keep the true `.env` out of Git. The initializer applies the support migration additively; do not point these demo commands at a shared or live database.

## Data and credits

Estimates and observations are distinguished in the exhibit. Map locations represent public areas, not wildlife sighting or nesting coordinates. Photographers, sources, and individual photo licenses are credited with each exhibit. The geographic relief uses Natural Earth public-domain data.
