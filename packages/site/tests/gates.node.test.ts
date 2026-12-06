import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');

let directory: string;

beforeAll(async () => {
  directory = await mkdtemp(join(ROOT, 'tests', 'gate-'));
});

afterAll(async () => {
  await rm(directory, { recursive: true, force: true });
});

type Run = Readonly<{ code: number | null; output: string }>;

/** Runs one of the site's recipes. */
function run(command: readonly string[]): Promise<Run> {
  return new Promise((done, fail) => {
    const child = spawn('aube', ['exec', '--', ...command], {
      cwd: ROOT,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    });
    let output = '';

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      output += chunk;
    });
    child.stderr.on('data', (chunk: string) => {
      output += chunk;
    });
    child.on('error', fail);
    child.on('close', (code) => {
      done({ code, output });
    });
  });
}

async function writeProbe(name: string, contents: string): Promise<string> {
  const file = join(directory, name);
  await writeFile(file, contents, 'utf8');
  return relative(ROOT, file);
}

const FORMATTED = `---
const greeting = 'Hello';
---

<p>{greeting}</p>
`;

describe('G13: the gates reach the site', () => {
  it('should pass a formatted .astro file through fmt-check', async () => {
    const file = await writeProbe('Formatted.astro', FORMATTED);

    await expect(run(['just', 'fmt-check', file])).resolves.toMatchObject({
      code: 0,
    });
  });

  it('should fail fmt-check on a misformatted .astro file', async () => {
    const file = await writeProbe(
      'Misformatted.astro',
      `---\nconst greeting   =  "Hello"\n---\n<p>{greeting}</p>\n`,
    );

    await expect(run(['just', 'fmt-check', file])).resolves.not.toMatchObject({
      code: 0,
    });
  });

  it('should pass a clean .astro script through lint', async () => {
    const file = await writeProbe('Clean.astro', FORMATTED);

    await expect(run(['just', 'lint', file])).resolves.toMatchObject({
      code: 0,
    });
  });

  it('should fail lint on an error in an .astro script', async () => {
    const file = await writeProbe(
      'LintError.astro',
      `<p>x</p>\n\n<script>\n  debugger;\n</script>\n`,
    );
    const result = await run(['just', 'lint', file]);

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('no-debugger');
  });

  it('should fail typecheck on a type error in an .astro frontmatter', async () => {
    await writeProbe(
      'TypeError.astro',
      `---\nconst count: number = 'many';\n---\n\n<p>{count}</p>\n`,
    );
    const result = await run(['just', 'typecheck']);

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('TypeError.astro');
  }, 120_000);
});
