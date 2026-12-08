# Oak Wildlife Exhibit

Editable PERN source for the Thai wildlife exhibition. This repository is independent of the Render deployment repository. The current baseline contains six exhibit stories; member submissions, zoo shops, AR and the new homepage are not included yet.

- `client/`: React UI, interactive map, story routing and controls
- `server/`: Express and the PostgreSQL data layer
- `db/`: Schema, seed and migrations
- `public/images/`: Exhibit map and image assets
- `scripts/`: Local database initialization and smoke checks

## Run on your computer

1. Clone this repository: `git clone https://github.com/gapza500/oak-wildlife-pern.git`. The public repository can be cloned without an invitation.
2. Use Node.js 22 or later and create a **fresh local PostgreSQL database** named `oak_wildlife`.
3. Set `DATABASE_URL` in your shell to that local database's connection string. Do not commit it or use credentials from the deployed site.
4. Run:

```sh
npm ci
npm run db:init
npm run build
npm start
```

Open `http://localhost:4192/` or `http://localhost:4192/preview/exhibit/`. In another terminal, run `npm test` with the server running. Initialization creates six exhibits and skips a previously initialized six-exhibit database; it is not a migration tool for other databases.

## Data and credits

Exhibit references, photographer names and applicable licenses are included in the exhibit data and shown in the site. The geographic relief is derived from Natural Earth public-domain data. Map positions are illustrative public places, not wildlife sighting or nesting coordinates. The repository does not claim a project-wide license for photographs; respect the terms shown for each asset.
