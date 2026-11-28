#!/usr/bin/env node
/**
 * scripts/verify-integrations.mjs
 * Verifies Supabase Edge Functions, env var sanity (names/lengths/prefixes only),
 * and schema table alignment between supabase/migrations and src/types/database.ts.
 *
 * Usage:
 *   node scripts/verify-integrations.mjs --offline   # Static + schema checks (CI safe)
 *   node scripts/verify-integrations.mjs --live      # Also probes live Edge Functions
 */
import fs from 'node:fs';
import path from 'node:path';

const args = new Set(process.argv.slice(2));
const mode = args.has('--live') ? 'live' : 'offline';

let failures = 0;
let warnings = 0;

function pass(msg) {
  console.log(`✅ ${msg}`);
}
function warn(msg) {
  warnings++;
  console.warn(`⚠️  ${msg}`);
}
function fail(msg) {
  failures++;
  console.error(`❌ ${msg}`);
}

// 1. Verify Edge Functions exist in supabase/functions/
const fnRoot = path.join(process.cwd(), 'supabase', 'functions');
const edgeFunctions = fs
  .readdirSync(fnRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== '_shared')
  .map((d) => d.name)
  .sort();

if (edgeFunctions.length === 0) {
  fail('No Edge Functions found in supabase/functions/');
} else {
  for (const fn of edgeFunctions) {
    const entry = path.join(fnRoot, fn, 'index.ts');
    if (!fs.existsSync(entry)) {
      fail(`Edge Function ${fn} is missing index.ts`);
    }
  }
  pass(`Discovered ${edgeFunctions.length} Edge Functions with index.ts`);
}

// 2. Collect Deno.env.get(...) secret names across supabase/functions
const secretNames = new Set();
function scanEnvNames(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanEnvNames(full);
    } else if (entry.name.endsWith('.ts')) {
      const content = fs.readFileSync(full, 'utf8');
      for (const m of content.matchAll(/Deno\.env\.get\(\s*["']([A-Z0-9_]+)["']\s*\)/g)) {
        secretNames.add(m[1]);
      }
    }
  }
}
scanEnvNames(fnRoot);
pass(`Edge Functions reference ${secretNames.size} env vars: ${[...secretNames].sort().join(', ')}`);

// 3. Check src/types/database.ts tables exist in supabase/migrations/*.sql
const dbTypesPath = path.join(process.cwd(), 'src', 'types', 'database.ts');
const migrationsDir = path.join(process.cwd(), 'supabase', 'migrations');
if (fs.existsSync(dbTypesPath) && fs.existsSync(migrationsDir)) {
  const dbTypes = fs.readFileSync(dbTypesPath, 'utf8');
  const tablesMatch = dbTypes.match(/Tables:\s*\{([\s\S]*?)\n\s{4}\};/);
  const sqlAll = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .map((f) => fs.readFileSync(path.join(migrationsDir, f), 'utf8'))
    .join('\n');

  if (tablesMatch) {
    const tableNames = [...tablesMatch[1].matchAll(/^\s{6}([a-z_][a-z0-9_]*):\s*\{/gm)].map((m) => m[1]);
    const missingInSql = tableNames.filter(
      (t) => !new RegExp(`create\\s+table\\s+(?:if\\s+not\\s+exists\\s+)?(?:public\\.)?${t}\\b`, 'i').test(sqlAll),
    );
    if (missingInSql.length > 0) {
      fail(`Tables in src/types/database.ts missing CREATE TABLE in migrations: ${missingInSql.join(', ')}`);
    } else {
      pass(`All ${tableNames.length} tables in src/types/database.ts match migrations`);
    }
  }
}

// 4. Env var sanity check (names, lengths, prefixes only — NEVER print full values)
const requiredPublicEnvs = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'NEXT_PUBLIC_APP_URL'];
for (const key of requiredPublicEnvs) {
  const val = process.env[key];
  if (!val) {
    if (mode === 'live') fail(`Missing ${key}`);
    else warn(`${key} not set in current shell (ok for --offline)`);
  } else if (val.includes('placeholder')) {
    if (mode === 'live') fail(`${key} is set to a placeholder value (len=${val.length})`);
    else warn(`${key} is placeholder (len=${val.length})`);
  } else {
    pass(`${key} is set (len=${val.length}, prefix=${val.slice(0, 8)}...)`);
  }
}

// 5. Live Edge Function probe (only in --live mode)
if (mode === 'live') {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl || supabaseUrl.includes('placeholder')) {
    fail('Cannot probe live Edge Functions without a real NEXT_PUBLIC_SUPABASE_URL');
  } else {
    for (const fn of edgeFunctions) {
      const url = `${supabaseUrl.replace(/\/$/, '')}/functions/v1/${fn}`;
      try {
        const res = await fetch(url, { method: 'OPTIONS' });
        if (res.status === 404) {
          fail(`Edge Function ${fn} returned HTTP 404 (not deployed)`);
        } else {
          pass(`Edge Function ${fn} reachable (HTTP ${res.status})`);
        }
      } catch (err) {
        fail(`Edge Function ${fn} probe error: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }
}

console.log(`\nSummary: ${failures} failure(s), ${warnings} warning(s) [mode=${mode}]`);
process.exit(failures > 0 ? 1 : 0);
