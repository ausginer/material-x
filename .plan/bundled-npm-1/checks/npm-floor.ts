// Runs `stage`'s "Check npm's version" step, read from the workflow, under
// `bash -eo pipefail` with a stub `npm` first on PATH, for each version.
// Run from the checkout's root: `yaml` resolves from its `node_modules`.
import { spawnSync } from 'node:child_process';
import { chmod, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { parse } = createRequire(join(process.cwd(), 'package.json'))('yaml');
const [workflowPath] = process.argv.slice(2);
const workflow = parse(await readFile(workflowPath, 'utf8'));
const step = workflow.jobs.stage.steps.find(
  (s: { name?: string }) => s.name === "Check npm's version",
);
const floor = String(workflow.env.NPM_MIN_VERSION);
console.log(`NPM_MIN_VERSION: ${floor}`);
console.log(`step script:\n${step.run}`);
const dir = await mkdtemp(join(tmpdir(), 'npm-floor-'));
for (const version of ['11.14.0', '11.9.0', '11.15.0', '11.20.0', '12.0.0']) {
  await writeFile(join(dir, 'npm'), `#!/bin/sh\necho ${version}\n`);
  await chmod(join(dir, 'npm'), 0o755);
  const result = spawnSync(
    'bash',
    ['--noprofile', '--norc', '-eo', 'pipefail', '-c', step.run],
    {
      env: { PATH: `${dir}:${process.env.PATH}`, NPM_MIN_VERSION: floor },
      encoding: 'utf8',
    },
  );
  console.log(`--- stub npm ${version}: exit ${result.status}`);
  process.stdout.write(result.stdout + result.stderr);
}
await rm(dir, { recursive: true });
