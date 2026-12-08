import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const roots = ['client', 'server', 'db', 'scripts'];
const textExtensions = new Set(['.js', '.jsx', '.mjs', '.css', '.sql', '.md', '.json', '.html']);
const suspicious = /\uFFFD|à¸|à¹|ðŸ|â€|Ã/g;
const failures = [];
const self = fileURLToPath(import.meta.url);

function visit(entryPath) {
  for (const entry of fs.readdirSync(entryPath, { withFileTypes: true })) {
    const absolute = path.join(entryPath, entry.name);
    if (entry.isDirectory()) {
      visit(absolute);
      continue;
    }
    if (!textExtensions.has(path.extname(entry.name))) continue;
    // The checker necessarily contains the signatures it searches for.
    if (path.resolve(absolute) === self) continue;
    const text = fs.readFileSync(absolute, 'utf8');
    const matches = text.match(suspicious);
    if (matches) failures.push({ path: path.relative(process.cwd(), absolute), count: matches.length });
  }
}

for (const root of roots) visit(path.resolve(root));

if (failures.length) {
  console.error(JSON.stringify({ result: 'FAIL', reason: 'SOURCE_TEXT_CORRUPTION', failures }, null, 2));
  process.exit(1);
}

console.log(JSON.stringify({ result: 'PASS', check: 'source-text', roots }, null, 2));
