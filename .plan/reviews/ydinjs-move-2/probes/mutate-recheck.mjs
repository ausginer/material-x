/**
 * The recheck's version: the five redirects of property 8 too, and a wait for
 * free memory before each run.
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
      /^(index\.html$|components\/|spec\/|get-started\/|material-x\/(roadmap|api|storybook)\/)/.test(
        f,
      ),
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
const FIVE = ['roadmap', 'api', 'api/box-quad', 'api/core', 'storybook'].map(
  (p) => 'material-x/' + p + '/index.html',
);
const five = (from, to) => async () => {
  for (const f of FIVE) await one(f, from, to)();
  return 'the five';
};
const one = (f, from, to) => async () => {
  const t = await readFile(dist + '/' + f, 'utf8');
  const u = t.replace(from, to);
  if (u === t) throw new Error('no change');
  await writeFile(dist + '/' + f, u);
  return f;
};
const LEAVE = /location\.replace\((`[^`]*`)\)/;
const search = async () => {
  const r = spawnSync('aube', ['exec', '--', 'pagefind', '--site', 'dist'], {
    cwd: site,
    encoding: 'utf8',
  });
  return 'pagefind ' + r.status;
};
// Each address has its own rows, so one run holds a mutation at each address.
const page = (p) => p + 'index.html';
const DROP_QUERY = ['${location.search}${', '${'];
const DROP_FRAGMENT = ['${location.hash}', ''];
const PUSH = [
  LEAVE,
  'history.pushState(null,"",location.href);location.replace($1)',
];
const LATE = [
  LEAVE,
  'addEventListener("load",()=>setTimeout(()=>location.assign($1)))',
];
const NO_REFRESH = [/<noscript>.*<\/noscript>/, ''];
const NO_LINK = [/<a href="[^"]*">([^<]*)<\/a>/, '$1'];
const NO_CANONICAL = [/<link rel="canonical"[^>]*>/, ''];
const inSitemap = (p) => [
  'sitemap.xml',
  '</urlset>',
  '  <url><loc>https://ydinjs.ausginer.com/' + p + '</loc></url>\n</urlset>',
];
const all =
  (...changes) =>
  async () => {
    for (const change of changes) await one(...change)();
    return '';
  };
const mutations = {
  none: async () => '',
  'five-1: roadmap query dropped, api fragment dropped, box-quad pushState, core location.assign after load, storybook leads to iframe.html':
    all(
      [page('material-x/roadmap/'), ...DROP_QUERY],
      [page('material-x/api/'), ...DROP_FRAGMENT],
      [page('material-x/api/box-quad/'), ...PUSH],
      [page('material-x/api/core/'), ...LATE],
      [
        page('material-x/storybook/'),
        '("/storybook/"',
        '("/storybook/iframe.html"',
      ],
    ),
  'five-2: roadmap no refresh, api no link, box-quad no canonical, core in the sitemap':
    all(
      [page('material-x/roadmap/'), ...NO_REFRESH],
      [page('material-x/api/'), ...NO_LINK],
      [page('material-x/api/box-quad/'), ...NO_CANONICAL],
      inSitemap('material-x/api/core/'),
    ),
  'five-3: storybook in the search': async () => {
    await one(
      page('material-x/storybook/'),
      '<body>',
      '<body data-pagefind-body>',
    )();
    const r = spawnSync('aube', ['exec', '--', 'pagefind', '--site', 'dist'], {
      cwd: site,
      encoding: 'utf8',
    });
    return 'pagefind ' + r.status;
  },
  'old-1: cards leads to another page, buttons fragment dropped, app-bars no link, badges no canonical, the root ignores path':
    all(
      [
        page('components/cards/'),
        '"/material-x/components/cards/"',
        '"/material-x/components/"',
      ],
      [page('components/buttons/'), ...DROP_FRAGMENT],
      [page('components/app-bars/'), ...NO_LINK],
      [page('components/badges/'), ...NO_CANONICAL],
      ['index.html', '("/material-x/","/storybook/")', '("/material-x/",null)'],
    ),
  'old-2: buttons pushState and no refresh, one in the sitemap': all(
    [page('components/buttons/'), ...PUSH],
    [page('components/buttons/'), ...NO_REFRESH],
    inSitemap('components/buttons/'),
  ),
};
await rm(saved, { recursive: true, force: true });
await cp(dist, saved, { recursive: true });
for (const [name, apply] of Object.entries(mutations)) {
  if (only && !name.includes(only)) continue;
  const note = await apply();
  for (const engine of engines.split(',')) {
    for (;;) {
      const s = spawnSync('.scripts/coordinator.sh', ['status', 'memory'], {
        cwd: process.env.SLOT,
        encoding: 'utf8',
      });
      if (JSON.parse(s.stdout).memory.anon < 11000) break;
      await new Promise((r) => setTimeout(r, 5000));
    }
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
