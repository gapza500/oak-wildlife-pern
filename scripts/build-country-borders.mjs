import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(fs.readFileSync(path.join(root, 'client/src/country-borders-full.json'), 'utf8'));
const bounds = { west: 96.5, south: 5, east: 106.5, north: 21 };
const margin = 0.15;

function isNear([longitude, latitude]) {
  return longitude >= bounds.west - margin && longitude <= bounds.east + margin
    && latitude >= bounds.south - margin && latitude <= bounds.north + margin;
}

function distance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function collectLine(coordinates, output) {
  let current = [];
  for (let index = 0; index < coordinates.length; index += 1) {
    const point = coordinates[index];
    const keep = isNear(point) || isNear(coordinates[index - 1] || point) || isNear(coordinates[index + 1] || point);
    if (!keep) {
      if (current.length >= 2) output.push(current);
      current = [];
      continue;
    }
    if (!current.length || distance(current.at(-1), point) >= 0.015 || index === coordinates.length - 1) current.push(point);
  }
  if (current.length >= 2) output.push(current);
}

const segments = [];
for (const feature of source.features) {
  const geometry = feature.geometry;
  if (!geometry) continue;
  if (geometry.type === 'LineString') collectLine(geometry.coordinates, segments);
  if (geometry.type === 'MultiLineString') geometry.coordinates.forEach((line) => collectLine(line, segments));
}

fs.writeFileSync(
  path.join(root, 'client/src/country-borders.json'),
  `${JSON.stringify({ bounds, source: 'Natural Earth Admin 0 boundary lines, version 5.1.0', segments })}\n`,
);

console.log(`Wrote ${segments.length} border segments.`);
