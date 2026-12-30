/**
 * Changes the built site in place as a mutation of the redirects' source would,
 * runs the rows A-1 to A-5 against it in each engine, and restores it.
 * node mutate.mjs <packages/site> <engines> [names]
 */
import { cp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { loadavg } from 'node:os';
const [, , site, engines, only] = process.argv;
const CONFIG = site + '/mut.config.ts',
  SETUP = site + '/tests/support/mut-setup.node.ts';
// The rows' own setup builds the site anew, which would undo the change.
await writeFile(
  SETUP,
  "import type { TestProject } from 'vitest/node';\nexport function setup(project: TestProject): void {\n  for (const key of ['siteBuildFailure','fixtureFailOutput','roadmapFailOutput','iconFailOutput','roadmapIconFailOutput','contentFailOutput','releaseFailOutput','excerptFailOutput','tilesFailOutput','categoriesFailOutput'] as const) project.provide(key, null);\n}\n",
);
await writeFile(
  CONFIG,
  "import { defineConfig } from 'vitest/config';\nimport { createSiteTestConfig } from '../../.scripts/vitest/vitest-config.ts';\nexport default defineConfig(() => {\n  const config = createSiteTestConfig(new URL('./', import.meta.url));\n  for (const project of config.test!.projects as any[]) project.test.globalSetup = ['tests/support/mut-setup.node.ts'];\n  return config;\n});\n",
);
const dist = site + '/dist',
  saved = site + '/dist-saved';
const redirects = async () =>
  (await readdir(dist, { recursive: true })).filter(
    (f) =>
      f.endsWith('index.html') &&
      /^(index\.html$|components\/|spec\/|get-started\/)/.test(f),
  );
const each = (from, to) => async () => {
  let n = 0;
  for (const f of await redirects()) {
    const t = await readFile(dist + '/' + f, 'utf8');
    const u = t.replace(from, to);
    if (u !== t) {
      n++;
      await writeFile(dist + '/' + f, u);
    }
  }
  return n + ' files';
};
const one = (f, from, to) => async () => {
  const t = await readFile(dist + '/' + f, 'utf8');
  const u = t.replace(from, to);
  if (u === t) throw new Error('no change');
  await writeFile(dist + '/' + f, u);
  return f;
};
const LEAVE = /location\.replace\((`[^`]*`)\)/;
const mutations = {
  none: async () => '',
  'A-1 components/buttons/ left out': async () => {
    await rm(dist + '/components/buttons', { recursive: true });
    return '';
  },
  'A-1 components/cards/ leads to another page': one(
    'components/cards/index.html',
    '"/material-x/components/cards/"',
    '"/material-x/components/"',
  ),
  'A-2 the fragment dropped': each('${location.hash}', ''),
  'A-2 the query dropped': each('${location.search}${', '${'),
  'A-2 an entry added with pushState': each(
    LEAVE,
    'history.pushState(null,"",location.href);location.replace($1)',
  ),
  'A-2 location.assign': each(LEAVE, 'location.assign($1)'),
  'A-2 location.assign after the load event': each(
    LEAVE,
    'addEventListener("load",()=>setTimeout(()=>location.assign($1)))',
  ),
  'A-3 no noscript refresh': each(/<noscript>.*<\/noscript>/, ''),
  'A-3 no link': each(/<a href="[^"]*">([^<]*)<\/a>/, '$1'),
  'A-4 the two swapped': one(
    'index.html',
    'isStorybook ? storybook : address',
    'isStorybook ? address : storybook',
  ),
  'A-4 path ignored': one(
    'index.html',
    '("/material-x/","/storybook/")',
    '("/material-x/",null)',
  ),
  'A-5 no canonical': each(/<link rel="canonical"[^>]*>/, ''),
  'A-5 a redirect in the sitemap': one(
    'sitemap.xml',
    '</urlset>',
    '  <url><loc>https://ydinjs.ausginer.com/components/buttons/</loc></url>\n</urlset>',
  ),
  'A-5 a redirect in the search': async () => {
    await one(
      'components/buttons/index.html',
      '<body>',
      '<body data-pagefind-body>',
    )();
    const r = spawnSync('aube', ['exec', '--', 'pagefind', '--site', 'dist'], {
      cwd: site,
      encoding: 'utf8',
    });
    return r.status + '';
  },
};
await rm(saved, { recursive: true, force: true });
await cp(dist, saved, { recursive: true });
for (const [name, apply] of Object.entries(mutations)) {
  if (only && !name.includes(only)) continue;
  const note = await apply();
  for (const engine of engines.split(',')) {
    const r = spawnSync(
      'aube',
      [
        'exec',
        '--',
        'vitest',
        'run',
        '-c',
        'mut.config.ts',
        '--reporter=json',
        '--outputFile=' + site + '/mut.json',
        'tests/rows/move.node.test.ts',
        'tests/rows/publish.node.test.ts',
        '-t',
        'A-|PB1|PB2',
      ],
      {
        cwd: site,
        encoding: 'utf8',
        env: { ...process.env, MX_TEST_ENGINES: engine },
      },
    );
    let line;
    try {
      const j = JSON.parse(await readFile(site + '/mut.json', 'utf8'));
      const tests = j.testResults.flatMap((f) => f.assertionResults);
      const failed = tests.filter((t) => t.status === 'failed');
      line =
        tests.filter((t) => t.status === 'passed').length +
        ' passed, ' +
        failed.length +
        ' failed' +
        failed
          .map(
            (t) =>
              '\n      ' +
              t.fullName +
              ' :: ' +
              t.failureMessages[0].split('\n')[0].slice(0, 160),
          )
          .join('');
      await rm(site + '/mut.json');
    } catch (e) {
      line = 'NO RESULT ' + e + (r.stdout + r.stderr).slice(-600);
    }
    console.log(
      name,
      note ? '(' + note + ')' : '',
      '|',
      engine,
      '|',
      line,
      '| load',
      loadavg()[0].toFixed(0),
    );
  }
  await rm(dist, { recursive: true });
  await cp(saved, dist, { recursive: true });
}
await rm(saved, { recursive: true });
await rm(CONFIG);
await rm(SETUP);
