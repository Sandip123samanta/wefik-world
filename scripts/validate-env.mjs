#!/usr/bin/env node
/**
 * scripts/validate-env.mjs
 * Runs as `prebuild`.
 * - When VERCEL_ENV=production: FAILS build if any required env var is missing, empty, or a placeholder.
 * - For preview / development / local / CI: warns only.
 */

const isProd = process.env.VERCEL_ENV === 'production';

const REQUIRED_PROD = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'NEXT_PUBLIC_APP_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
];

const RECOMMENDED = [
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
  'NEXT_PUBLIC_RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'RAZORPAY_WEBHOOK_SECRET',
  'RESEND_API_KEY',
];

function isPlaceholder(val) {
  if (!val || !val.trim()) return true;
  const v = val.trim().toLowerCase();
  return (
    v === 'placeholder' ||
    v.includes('placeholder') ||
    v.startsWith('changeme') ||
    v.startsWith('your-') ||
    v.startsWith('xxx')
  );
}

const failures = [];
const warnings = [];

for (const name of REQUIRED_PROD) {
  const val = process.env[name];
  if (isPlaceholder(val)) {
    const msg = `${name} is missing, empty, or a placeholder`;
    if (isProd) failures.push(msg);
    else warnings.push(msg);
  }
}

for (const name of RECOMMENDED) {
  const val = process.env[name];
  if (isPlaceholder(val)) {
    warnings.push(`${name} is missing, empty, or a placeholder`);
  }
}

for (const w of warnings) {
  console.warn(`⚠️  [validate-env] ${w}`);
}

if (failures.length > 0) {
  for (const f of failures) {
    console.error(`❌ [validate-env] ${f}`);
  }
  console.error('❌ Production build aborted due to invalid environment configuration.');
  process.exit(1);
}

console.log(`✅ [validate-env] Passed (VERCEL_ENV=${process.env.VERCEL_ENV || 'local'})`);
