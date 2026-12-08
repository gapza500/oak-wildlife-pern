import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getExhibit, listExhibits, pool } from './db.js';

const app = express();
const port = Number(process.env.PORT || 4192);
const host = process.env.HOST || '127.0.0.1';
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '../dist');

// The public entry is the six-stop exhibition. Legacy experiment routes are
// intentionally not shipped in this release, so visitors cannot fall back
// into the old hub or decision-game prototype.
app.get('/', (_request, response) => {
  response.redirect(302, '/preview/exhibit/');
});

app.get(['/preview', '/preview/', '/preview/play', '/preview/play/'], (_request, response) => {
  response.status(404).json({ error: 'LEGACY_ROUTE_NOT_SHIPPED' });
});

app.get('/api/exhibits', async (_request, response) => {
  try {
    response.json({ exhibits: await listExhibits() });
  } catch (error) {
    console.error('GET /api/exhibits failed', error.message);
    response.status(503).json({ error: 'EXHIBIT_DATA_UNAVAILABLE' });
  }
});

app.get('/api/exhibits/:slug', async (request, response) => {
  try {
    const exhibit = await getExhibit(request.params.slug);
    if (!exhibit) return response.status(404).json({ error: 'EXHIBIT_NOT_FOUND' });
    return response.json({ exhibit });
  } catch (error) {
    console.error('GET /api/exhibits/:slug failed', error.message);
    return response.status(503).json({ error: 'EXHIBIT_DATA_UNAVAILABLE' });
  }
});

app.use('/preview/exhibit', express.static(dist));
app.get(/^\/preview\/exhibit(?:\/.*)?$/, (_request, response) => {
  response.sendFile(path.join(dist, 'index.html'));
});

const server = app.listen(port, host, () => {
  console.log(`Teacher Oak PERN preview listening on http://${host}:${port}/preview/exhibit/`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

export { app };
