import fs from 'node:fs';
import path from 'node:path';

function walk(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walk(full, fileList);
    } else {
      fileList.push(full);
    }
  }
  return fileList;
}

const allAppFiles = walk('src/app');
const routeDirs = {};
for (const f of allAppFiles) {
  const base = path.basename(f);
  if (base.startsWith('page.') || base.startsWith('route.')) {
    const dir = path.dirname(f);
    routeDirs[dir] = (routeDirs[dir] || []).concat(base);
  }
}

let conflicts = 0;
for (const [dir, files] of Object.entries(routeDirs)) {
  if (files.length > 1) {
    console.error(`FAIL: Conflicting route files in ${dir}: ${files.join(', ')}`);
    conflicts++;
  }
}

if (conflicts === 0) {
  console.log(`PASS: 0 conflicting route handlers in src/app (${Object.keys(routeDirs).length} routes checked)`);
} else {
  process.exit(1);
}
