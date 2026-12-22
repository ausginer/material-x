/**
 * Ends the second project's page with SIGABRT while it opens, in a run of
 * `project-change.config.ts`, and prints how Vitest's output ends. Both logs of
 * #941 end in the same way, and a page that is killed while a test file runs
 * (`kill-page.sh`) ends differently.
 *
 *   node .plan/firefox-page-crash-1/probes/kill-opening-page.ts
 */
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** The content processes of pages below a process. */
function findPages(pid: number): number[] {
  let children: number[] = [];

  try {
    children = execFileSync('pgrep', ['-P', String(pid)], { encoding: 'utf8' })
      .split('\n')
      .filter(Boolean)
      .map(Number);
  } catch {
    return [];
  }

  return children.flatMap((child) => {
    // A process that Firefox's fork server started has one string, padded.
    const args = readFileSync(`/proc/${child}/cmdline`, 'utf8');

    return [
      ...(/[\s\0]tab[\s\0]*$/.test(args) ? [child] : []),
      ...findPages(child),
    ];
  });
}

const run = spawn(
  'node_modules/.bin/vitest',
  [
    'run',
    '--config',
    '.plan/firefox-page-crash-1/probes/project-change.config.ts',
  ],
  {
    env: {
      ...process.env,
      MX_TEST_ENGINES: 'firefox',
      NO_COLOR: '1',
      PROBE_PAIRS: '1',
      DEBUG: 'vitest:browser:p*,pw:browser*',
    },
  },
);
let output = '';
let killed = 0;

function read(chunk: Buffer): void {
  output += chunk.toString();

  const browser = /<launched> pid=(\d+)/.exec(output)?.[1];

  // The line that Vitest logs before it navigates the page, for the second time.
  if (
    killed === 0 &&
    browser &&
    output.split('browser page is created, opening').length === 3
  ) {
    for (const pid of findPages(Number(browser))) {
      process.kill(pid, 'SIGABRT');
      killed += 1;
    }
  }
}

run.stdout.on('data', read);
run.stderr.on('data', read);
run.on('close', (code) => {
  const lines = output
    .split('\n')
    .filter((line) => !/JavaScript|orchestrator|^\s*$/.test(line));
  const start = lines.findLastIndex((line) => line.includes('is created'));

  console.log(lines.slice(start).join('\n'));
  console.log(`killed ${killed}, exit ${code}`);
});
