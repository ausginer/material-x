// Runs the rows over one copy that mutants.mjs wrote, without the site's builds, from packages/site:
// R_BUILDS=<copy> R_ENGINE=<engine> aube exec -- vitest run -c ../../.plan/reviews/tabs-scroll-2/probes/rows.config.mjs
// tests/rows/snapshot-fixture.node.test.ts -t '#1173'. A run prints the copy that it reads. Vitest's module cache is off,
// because its key doesn't have R_BUILDS, and a later run would read the first one's copy.

const root = new URL('../../../../packages/site/', import.meta.url).pathname;
const nul = Object.fromEntries(
  [
    'siteBuildFailure',
    'fixtureFailOutput',
    'roadmapFailOutput',
    'iconFailOutput',
    'roadmapIconFailOutput',
    'contentFailOutput',
    'releaseFailOutput',
    'excerptFailOutput',
    'tilesFailOutput',
    'categoriesFailOutput',
  ].map((k) => [k, null]),
);
export default {
  root,
  plugins: [
    {
      name: 'builds',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/tests/support/snapshot.ts')) {
          const from = "resolve(import.meta.dirname, '../fixture/dist')";
          if (code.split(from).length !== 2) throw new Error('builds');
          console.error('BUILDS ' + process.env.R_BUILDS);
          return code.replace(from, JSON.stringify(process.env.R_BUILDS));
        }
      },
    },
  ],
  test: {
    fsModuleCache: false,
    include: ['tests/rows/**/*.node.test.ts'],
    environment: 'node',
    env: { SITE_ENGINE: process.env.R_ENGINE },
    testTimeout: 30000,
    hookTimeout: 60000,
    setupFiles: ['tests/support/require-build.ts'],
    provide: nul,
    server: { deps: { inline: ['@material/material-color-utilities'] } },
  },
};
