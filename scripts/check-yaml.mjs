import fs from 'node:fs';
import path from 'node:path';
import yaml from 'yaml';

const workflowsDir = '.github/workflows';
const files = fs.readdirSync(workflowsDir).filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'));

let failed = false;

for (const file of files) {
  const fullPath = path.join(workflowsDir, file);
  try {
    const content = fs.readFileSync(fullPath, 'utf8');
    const doc = yaml.parse(content);
    const jobs = Object.keys(doc.jobs || {});
    const jobSet = new Set();
    const stepIdSet = new Set();

    for (const j of jobs) {
      if (jobSet.has(j)) {
        console.error(`FAIL: ${fullPath} has duplicate job identifier "${j}"`);
        failed = true;
      }
      jobSet.add(j);

      const steps = doc.jobs[j].steps || [];
      for (const s of steps) {
        if (s.id) {
          const qualifiedId = `${j}.${s.id}`;
          if (stepIdSet.has(qualifiedId)) {
            console.error(`FAIL: ${fullPath} has duplicate step ID "${s.id}" in job "${j}"`);
            failed = true;
          }
          stepIdSet.add(qualifiedId);
        }
      }
    }

    if (!failed) {
      console.log(`PASS: ${fullPath} OK (valid YAML, ${jobs.length} jobs, 0 duplicate identifiers)`);
    }
  } catch (err) {
    console.error(`FAIL: ${fullPath} YAML parse error: ${err.message}`);
    failed = true;
  }
}

process.exit(failed ? 1 : 0);
