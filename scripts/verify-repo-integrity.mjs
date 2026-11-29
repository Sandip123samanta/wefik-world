#!/usr/bin/env node
/**
 * scripts/verify-repo-integrity.mjs
 * Comprehensive repository integrity verification guard.
 *
 * Checks:
 * 1. Conflict markers (<<<<<<<, =======, >>>>>>>) in tracked source files
 * 2. JSON / JSONC syntax validity and duplicate key detection
 * 3. GitHub Actions YAML validity and duplicate job/step identifiers
 * 4. Supabase migration numbering (no duplicate prefixes)
 * 5. Lockfile sync verification (package.json vs package-lock.json)
 * 6. Untracked secret/env hygiene (no tracked .env, .audit-private, or build artifacts)
 * 7. File size guard (no tracked file > 5 MB)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import yaml from 'yaml';
import { checkJsonDuplicates } from './check-json-duplicates.mjs';

const failures = [];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function getTrackedFiles() {
  try {
    const stdout = execSync('git ls-files', { encoding: 'utf8' });
    return stdout.split('\n').map((l) => l.trim()).filter(Boolean);
  } catch (err) {
    failures.push(`Failed to list tracked files via git: ${err.message}`);
    return [];
  }
}

const trackedFiles = getTrackedFiles();

// 1. Conflict Markers
console.log('--- 1. Checking for conflict markers ---');
const CONFLICT_REGEX = /^(<{7}|={7}|>{7})(?:\s|$)/;
for (const file of trackedFiles) {
  // Skip binary files and markdown docs that might document markers
  if (file.endsWith('.md') || file.endsWith('.png') || file.endsWith('.jpg') || file.endsWith('.svg') || file.endsWith('.ico')) {
    continue;
  }
  if (!fs.existsSync(file)) continue;

  try {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (CONFLICT_REGEX.test(lines[i])) {
        failures.push(`Conflict marker found in ${file}:${i + 1}`);
        break;
      }
    }
  } catch {
    // Binary or unreadable file
  }
}

// 2. JSON / JSONC validity & duplicate keys
console.log('--- 2. Checking JSON files for syntax and duplicate keys ---');
const jsonFiles = trackedFiles.filter((f) => f.endsWith('.json') || f.endsWith('.jsonc'));
for (const file of jsonFiles) {
  if (!fs.existsSync(file)) continue;
  try {
    const duplicates = checkJsonDuplicates(file);
    if (duplicates.length > 0) {
      failures.push(`Duplicate key in ${file}: ${duplicates.map((d) => `"${d.key}" at line ${d.line}`).join(', ')}`);
    }
  } catch (err) {
    failures.push(`Invalid JSON syntax in ${file}: ${err.message}`);
  }
}

// 3. YAML validity & duplicate jobs/steps in .github/workflows
console.log('--- 3. Checking GitHub workflow YAML integrity ---');
const workflowFiles = trackedFiles.filter(
  (f) => f.startsWith('.github/workflows/') && (f.endsWith('.yml') || f.endsWith('.yaml'))
);
for (const file of workflowFiles) {
  if (!fs.existsSync(file)) continue;
  try {
    const content = fs.readFileSync(file, 'utf8');
    const doc = yaml.parse(content);
    const jobs = Object.keys(doc.jobs || {});
    const jobSet = new Set();
    const stepIdSet = new Set();

    for (const j of jobs) {
      if (jobSet.has(j)) {
        failures.push(`Duplicate job ID in ${file}: "${j}"`);
      }
      jobSet.add(j);

      const steps = doc.jobs[j].steps || [];
      for (const s of steps) {
        if (s.id) {
          const qualifiedId = `${j}.${s.id}`;
          if (stepIdSet.has(qualifiedId)) {
            failures.push(`Duplicate step ID in ${file} (job ${j}): "${s.id}"`);
          }
          stepIdSet.add(qualifiedId);
        }
      }
    }
  } catch (err) {
    failures.push(`YAML parse error in ${file}: ${err.message}`);
  }
}

// 4. SQL migration numbering
console.log('--- 4. Checking Supabase migration numbering ---');
const migrationDir = 'supabase/migrations';
if (fs.existsSync(migrationDir)) {
  const migrations = fs.readdirSync(migrationDir).filter((f) => f.endsWith('.sql'));
  const prefixMap = new Map();
  for (const m of migrations) {
    const match = m.match(/^(\d+)_/);
    if (match) {
      const prefix = match[1];
      if (prefixMap.has(prefix)) {
        failures.push(`Duplicate migration prefix "${prefix}": ${prefixMap.get(prefix)} and ${m}`);
      } else {
        prefixMap.set(prefix, m);
      }
    }
  }
}

// 5. Tracked sensitive or build artifacts
console.log('--- 5. Checking for illegally tracked files ---');
for (const file of trackedFiles) {
  const base = path.basename(file);
  if (base.startsWith('.env') && base !== '.env.example') {
    failures.push(`Tracked environment file forbidden: ${file}`);
  }
  if (file.includes('.audit-private/') || file.startsWith('.audit-private')) {
    failures.push(`Tracked audit-private file forbidden: ${file}`);
  }
  if (file.startsWith('.next/') || file.startsWith('out/') || file.startsWith('dist/')) {
    failures.push(`Tracked build artifact forbidden: ${file}`);
  }
}

// 6. Max file size guard
console.log('--- 6. Checking file sizes <= 5MB ---');
for (const file of trackedFiles) {
  if (!fs.existsSync(file)) continue;
  try {
    const stat = fs.statSync(file);
    if (stat.size > MAX_FILE_SIZE_BYTES) {
      failures.push(`File exceeds 5MB limit: ${file} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
    }
  } catch {
    // Ignore stat errors for symlinks or missing files
  }
}

// 7. Lockfile in-sync verification
console.log('--- 7. Checking package-lock.json synchronization ---');
try {
  execSync('npm ci --dry-run', { stdio: 'pipe' });
} catch (err) {
  failures.push(`package-lock.json is out of sync with package.json: ${err.message}`);
}

// Final Verdict
if (failures.length > 0) {
  console.error('\n❌ REPOSITORY INTEGRITY CHECK FAILED:');
  for (const f of failures) {
    console.error(`  - ${f}`);
  }
  process.exit(1);
} else {
  console.log('\n✅ REPOSITORY INTEGRITY CHECK PASSED (all checks clean).');
  process.exit(0);
}
