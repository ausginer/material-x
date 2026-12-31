/*
 * Runs the swatches' rows in Chromium against the built site with one mutation
 * of the picker's style at a time, and names the rows that fail. It changes the
 * built CSS and not the source, so no mutation needs a build, and it restores
 * each file. Run it after `just test`, with a Vitest configuration whose global
 * setup builds nothing.
 *
 * node .plan/swatch-line-1/probes/mutate.ts <vitest config>
 */
import { spawn } from 'node:child_process';
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';

const site = resolve(import.meta.dirname, '../../../packages/site');
const REPORT = resolve(tmpdir(), `swatch-mutations-${process.pid}.json`);
const START = '.swatch{isolation:isolate';
const END = '.seed-source{margin-block-start:-12px}';
const LINE = 'color-mix(in oklab, var(--seed) 90%, light-dark(#000,#fff))';
const replace = (from: string, to: string) => (css: string) => {
  if (!css.includes(from)) throw new Error(`not in the style: ${from}`);
  return css.replace(from, () => to);
};
const add = (rule: string) => replace(END, END + rule);
const helper = resolve(site, 'tests/support/swatch.ts');
const MUTATIONS: Record<string, (css: string) => string> = {
  none: (css) => css,
  'the style before the unit': add(
    '.swatch:before{background-color:var(--md-sys-color-outline);scale:calc((var(--swatch-size) + 3)/var(--swatch-size))}.swatch:after{display:none}.swatch .shape{scale:none}',
  ),
  'the state layer over the line': add(
    '.swatch:hover:before,.swatch:active:before,.swatch:has(:focus-visible):before{background-image:linear-gradient(#0002,#0002)}',
  ),
  'black in both schemes': replace('light-dark(#000,#fff)', '#000'),
  "the swatch's own color in the line": replace(LINE, 'var(--seed)'),
  'a gap in the color of the page': replace(
    '.swatch:after{background-color:var(--md-sys-color-surface-container-high)',
    '.swatch:after{background-color:var(--md-sys-color-surface)',
  ),
  'no gap': add('.swatch:after{display:none}'),
  'the line 3px larger than the shape': add(
    '.swatch:before{scale:calc((var(--swatch-size) + 3)/var(--swatch-size))}',
  ),
  "the gap without the shape's turn": add(
    '.swatch:after{rotate:0deg!important}',
  ),
  'the gap sized and not scaled': add(
    '.swatch:after{scale:none;inline-size:calc((var(--swatch-size) - 3)*1px);block-size:calc((var(--swatch-size) - 3)*1px)}',
  ),
  'no stacking context': replace('.swatch{isolation:isolate;', '.swatch{'),
  'a swatch of 50px': add('.swatch{inline-size:50px;block-size:50px}'),
};

const files: string[] = [];
for (const folder of ['dist/_astro', 'tests/fixture/dist/projects/_astro']) {
  for (const name of await readdir(resolve(site, folder))) {
    const path = resolve(site, folder, name);
    if (
      /\.(?:js|css)$/u.test(name) &&
      (await readFile(path, 'utf8')).includes(START)
    )
      files.push(path);
  }
}
if (files.length !== 4) throw new Error(`${files.length} files have the style`);

function run(): Promise<string> {
  return new Promise((done) => {
    let output = '';
    const child = spawn(
      'aube',
      [
        'exec',
        '--',
        'vitest',
        'run',
        '-c',
        process.argv[2]!,
        '--root',
        site,
        '--project',
        'rows',
        '--reporter',
        'json',
        '--outputFile',
        REPORT,
        '-t',
        '#1261|B-6: the swatches',
        'tests/rows/picker.node.test.ts',
        'tests/rows/project-colors.node.test.ts',
      ],
      { cwd: site },
    );
    child.stdout.on('data', (chunk) => {
      output += chunk;
    });
    child.stderr.on('data', (chunk) => {
      output += chunk;
    });
    child.on('close', async () => {
      const report = JSON.parse(
        await readFile(REPORT, 'utf8').catch(() => {
          throw new Error(output);
        }),
      );
      await rm(REPORT);
      const rows = report.testResults.flatMap(
        (file: any) => file.assertionResults,
      );
      const failed = rows.filter(({ status }: any) => status === 'failed');
      done(
        [
          `${rows.filter(({ status }: any) => status === 'passed').length} pass, ${failed.length} fail`,
          ...failed.map(({ fullName }: any) => `  - ${fullName}`),
        ].join('\n'),
      );
    });
  });
}

const originals = await Promise.all(
  files.map((path) => readFile(path, 'utf8')),
);
const restore = () =>
  Promise.all(files.map((path, index) => writeFile(path, originals[index]!)));
try {
  for (const [name, mutate] of Object.entries(MUTATIONS)) {
    await Promise.all(
      files.map((path, index) => writeFile(path, mutate(originals[index]!))),
    );
    console.log(`## ${name}\n${await run()}\n`);
  }
} finally {
  await restore();
}

// The contrast in the 48 schemes is computed from the line's color.
const source = await readFile(helper, 'utf8');
try {
  await writeFile(helper, source.replace('${hex} 90%', '${hex} 100%'));
  console.log(
    `## the swatch's own color in the rows' calculation\n${await run()}\n`,
  );
} finally {
  await writeFile(helper, source);
}
