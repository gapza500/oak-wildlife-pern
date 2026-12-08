# Render preparation — not deployed

This folder is a deployment-preparation copy of C7. It does not change the QA candidate or the current `chatgpt.site` version.

## What Render would run

```text
Build:        npm ci && npm run build
First seed:   npm run db:init
Start:        npm start
Health check: GET /api/exhibits
```

`render.yaml` creates one Node web service and one private-network PostgreSQL database in Singapore. `DATABASE_URL` is supplied by Render; no credential is stored here. `HOST=0.0.0.0` is set only in the Render service. Local runs continue to bind to `127.0.0.1` unless `HOST` is explicitly set.

The seed command is intentionally conservative:

- If neither table exists, it runs the five SQL files in one transaction and verifies exactly six exhibits.
- If both tables exist with six exhibits, it does nothing.
- A partial schema or any other exhibit count stops with an error instead of overwriting data.

## Local Linux smoke

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm run build
DATABASE_URL='postgresql://USER:PASSWORD@HOST:5432/DATABASE' PORT=4192 npm start
```

Then check:

```bash
curl -i http://127.0.0.1:4192/preview/exhibit/
curl -i http://127.0.0.1:4192/preview/exhibit/exhibits/seagrass
curl -i http://127.0.0.1:4192/api/exhibits
```

Or run the packaged Node-only smoke against that server:

```bash
TEST_BASE_URL=http://127.0.0.1:4192 npm test
```

On a machine intentionally exercising the no-database failure path, add `ALLOW_API_UNAVAILABLE=1`; that mode requires the API's documented `503 EXHIBIT_DATA_UNAVAILABLE` response rather than treating any failure as a pass.

## Important hosting boundary

Changing the audience of the existing `chatgpt.site` only changes who can open that static Site. It does not add a Node process or PostgreSQL connection. A real PERN preview needs a separate approved full-stack host (such as the prepared Render service) and a deliberate link or proxy decision later.
