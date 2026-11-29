# Contributing Guidelines

## Conflict Resolution and Merge Hygiene

1. **Never "Accept Both" on JSON or Lockfiles:**
   Never resolve merge conflicts with "accept both" on `package.json`, `package-lock.json`, `tsconfig.json`, or any other structured JSON/YAML or generated files. Accepting both causes duplicate keys, syntax corruption, and dependency mismatches.
   - For `package.json`: Choose the intended version constraints cleanly, then regenerate the lockfile using `npm install --package-lock-only` (or `npm ci`).
   - For `package-lock.json`: Check out the target branch's lockfile, merge the manifest, and re-run `npm install --package-lock-only`.

2. **Branch Workflow:**
   - Always merge `main` into your feature branch and resolve conflicts locally on the feature branch.
   - Run the full verification suite (`npm run typecheck`, `npm run lint`, `npm test`, `node scripts/verify-repo-integrity.mjs`, `node scripts/check-secrets.mjs`) locally before creating or merging a pull request.
   - Ensure all GitHub Actions CI checks pass before merging into `main`.
