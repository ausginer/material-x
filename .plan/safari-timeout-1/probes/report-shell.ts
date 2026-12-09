// #663's reviewer-1 repair: runs the `Failed projects` step's shell and the
// `issue` job's shell, read from `.github/workflows/safari.yml`, on four logs
// with each result, without GitHub. A stub `gh` prints the issue it would
// create. Run from the repository root: node .plan/safari-timeout-1/probes/report-shell.ts
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile, chmod } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'yaml';

type Step = Readonly<{ id?: string; run?: string }>;
const workflow = parse(await readFile('.github/workflows/safari.yml', 'utf8'));
const stepShell = (workflow.jobs.safari.steps as Step[]).find(
  (s) => s.id === 'failed',
)!.run!;
const issueShell = (workflow.jobs.issue.steps as Step[])[0]!.run!;

const logs: Readonly<Record<string, string>> = {
  'three projects exited 0, then cancelled':
    'browser/core/safari (safari) exited with 0\nbrowser/drag/safari (safari) exited with 0\nbrowser/material-x/safari (safari) exited with 0\n',
  'one exited 0, one exited 1, then cancelled':
    'browser/core/safari (safari) exited with 0\nbrowser/material-x/safari (safari) exited with 1\n',
  'no project reported a status': '',
  'one project exited 1, then the job failed':
    'browser/core/safari (safari) exited with 0\nbrowser/material-x/safari (safari) exited with 1\n',
};

const dir = await mkdtemp(join(tmpdir(), 'report-shell-'));
try {
  await writeFile(
    join(dir, 'gh'),
    '#!/usr/bin/env bash\ncase "$1 $2" in\n  "label list") echo safari ;;\n  "issue list") ;;\n  "issue create") shift 2; printf "%s\\n" "$@" ;;\nesac\n',
  );
  await chmod(join(dir, 'gh'), 0o755);
  for (const [name, log] of Object.entries(logs)) {
    for (const result of name.includes('cancelled') ||
    name.startsWith('no project')
      ? ['cancelled', 'failure']
      : ['failure']) {
      await writeFile(join(dir, 'safari.log'), log);
      await writeFile(join(dir, 'out'), '');
      execFileSync('bash', ['-e', '-c', stepShell], {
        env: {
          ...process.env,
          RUNNER_TEMP: dir,
          GITHUB_OUTPUT: join(dir, 'out'),
        },
      });
      const out = Object.fromEntries(
        (await readFile(join(dir, 'out'), 'utf8'))
          .split('\n')
          .filter(Boolean)
          .map((l) => [
            l.slice(0, l.indexOf('=')),
            l.slice(l.indexOf('=') + 1),
          ]),
      );
      const issue = execFileSync('bash', ['-e', '-c', issueShell], {
        env: {
          ...process.env,
          PATH: `${dir}:${process.env['PATH']}`,
          RUN_URL: 'run',
          COMMIT: 'sha',
          MACOS: 'm',
          SAFARI: 's',
          FAILED: out['projects'] ?? '',
          ENDED: out['ended'] ?? '',
          RESULT: result,
        },
        encoding: 'utf8',
      });
      console.log(
        `== ${name}, result ${result}\nstep: projects=${JSON.stringify(out['projects'])} ended=${JSON.stringify(out['ended'])}\n${issue}`,
      );
    }
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
