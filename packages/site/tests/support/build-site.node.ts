/**
 * The one build of the site per Vitest run, as the site projects' global
 * setup, so no row reads a stale build (`repo:RD-139` property 11). It waits
 * for material-x's build of the run, which the site imports, then runs what
 * `just build` runs: Astro's build, then Pagefind's index. The snapshot's rows
 * also read the site's pages as Astro writes them without the snapshot, and
 * the snapshot's fixture, built as the site is (`repo:RD-143`), under
 * `tests/fixture/dist/`, and the site built from the spec copy's fixture,
 * `tests/fixture/spec-copy/` (`repo:RD-162`), and the site built from the roadmap's
 * fixture, `tests/fixture/roadmap/`, and from a roadmap that the build refuses
 * (`repo:RD-169`), and with a page whose icons the font lacks and from a roadmap
 * whose entry that isn't shown has such an icon (`repo:RD-183`), and from
 * content entries that the build refuses (`repo:RD-172`), and the site built with `tests/fixture/packages/` in place
 * of the packages' files, and with a page of each project,
 * `tests/fixture/project-page.astro` (`repo:RD-277`), and with a released material-x, from a spec copy
 * without the page that Home shows and with a component on Home that isn't
 * available, each of which the build refuses (`repo:RD-173`), and with
 * a component in another category than its stories, which the build refuses
 * too (`repo:RD-258`).
 *
 * The run reads the GitHub star count once, before its first build, and each
 * build inherits it as `MX_STAR_COUNT`, so the builds that the snapshot's rows
 * compare draw the same button (#652).
 *
 * Each engine's project evaluates this module in its own module runner, so the
 * first one starts the build and keeps it on the process's global object, and
 * the others wait for it. A failure is provided rather than thrown, because a
 * throw here ends the run for every project. `require-build.ts` raises it.
 */
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import type { TestProject } from 'vitest/node';
// eslint-disable-next-line import-x/no-relative-packages
import { buildOnce as buildMaterialX } from '../../../material-x/tests/support/build-package.node.ts';

declare module 'vitest' {
  export interface ProvidedContext {
    /** What the site's build reported if it failed, including its output. */
    siteBuildFailure: string | null;
    /**
     * The output of the build of the fixture's failing pages, or `null` if
     * that build passed.
     */
    fixtureFailOutput: string | null;
    /**
     * The output of the build of the roadmap that the build refuses, or
     * `null` if that build passed.
     */
    roadmapFailOutput: string | null;
    /**
     * The output of the build with `tests/fixture/icon-page.astro`, whose
     * markup and style name icons that the icon font doesn't hold, or `null`
     * if that build passed.
     */
    iconFailOutput: string | null;
    /**
     * The output of the build from `tests/fixture/roadmap-icon/`, whose one
     * entry isn't shown and has an icon that the icon font doesn't hold, or
     * `null` if that build passed.
     */
    roadmapIconFailOutput: string | null;
    /**
     * The output of the build of the content entries that the build refuses,
     * or `null` if that build passed.
     */
    contentFailOutput: string | null;
    /**
     * The output of the build with a released material-x, or `null` if that
     * build passed.
     */
    releaseFailOutput: string | null;
    /**
     * The output of the build from the spec copy without Home's page, or
     * `null` if that build passed.
     */
    excerptFailOutput: string | null;
    /**
     * The output of the build whose Home lists a component that isn't
     * available, or `null` if that build passed.
     */
    tilesFailOutput: string | null;
    /**
     * The output of the build with a component in another category than its
     * stories, or `null` if that build passed.
     */
    categoriesFailOutput: string | null;
  }
}

const ROOT = resolve(import.meta.dirname, '../..');
const BUILD = Symbol.for('@ydinjs/site: the build of this run');

type Builds = Readonly<{
  failure: string | null;
  fixtureFailOutput: string | null;
  roadmapFailOutput: string | null;
  iconFailOutput: string | null;
  roadmapIconFailOutput: string | null;
  contentFailOutput: string | null;
  releaseFailOutput: string | null;
  excerptFailOutput: string | null;
  tilesFailOutput: string | null;
  categoriesFailOutput: string | null;
}>;

/** Runs `command` in the site, and resolves with its failure, or `null`. */
function run(
  command: readonly string[],
  env: Readonly<Record<string, string>> = {},
): Promise<string | null> {
  return new Promise((done) => {
    const child = spawn(command[0]!, command.slice(1), {
      cwd: ROOT,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', ...env },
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
    child.on('error', ({ message }) => {
      done(`${command[0]!} did not start: ${message}`);
    });
    child.on('close', (code) => {
      done(
        code === 0
          ? null
          : `${command.join(' ')} exited with ${code}\n${output}`,
      );
    });
  });
}

/** Runs `astro build`, into `outDir` when it is given. */
function astroBuild(
  { root, outDir }: Readonly<{ root?: string; outDir?: string }>,
  env: Readonly<Record<string, string>> = {},
): Promise<string | null> {
  return run(
    [
      'aube',
      'exec',
      '--',
      'astro',
      'build',
      ...(root ? ['--root', root] : []),
      ...(outDir ? ['--outDir', outDir] : []),
    ],
    env,
  );
}

const FIXTURE = 'tests/fixture';
const OFF = { MX_SNAPSHOT: 'off' };
/**
 * What a build from a fixture copy of the spec takes with it. Such a copy holds
 * none of the roadmap's pages and none of the available components, so the build
 * has no roadmap entries, no content entries and no tiles on Home, and the
 * copy's one component has its own icon, its own category and no elements.
 */
const FIXTURE_COPY = {
  SITE_ROADMAP: `${FIXTURE}/roadmap-empty`,
  SITE_COMPONENT_CONTENT: `${FIXTURE}/content-none`,
  SITE_COMPONENT_ICONS: `${FIXTURE}/spec-copy-icons.ts`,
  SITE_COMPONENT_CATEGORIES: `${FIXTURE}/spec-copy-categories.ts`,
  SITE_COMPONENT_ELEMENTS: `${FIXTURE}/spec-copy-elements.ts`,
  SITE_HOME_COMPONENTS: `${FIXTURE}/home-components-none.ts`,
};

function failedBuild(failure: string): Builds {
  return {
    failure,
    fixtureFailOutput: null,
    roadmapFailOutput: null,
    iconFailOutput: null,
    roadmapIconFailOutput: null,
    contentFailOutput: null,
    releaseFailOutput: null,
    excerptFailOutput: null,
    tilesFailOutput: null,
    categoriesFailOutput: null,
  };
}

async function build(): Promise<Builds> {
  const materialXFailure = await buildMaterialX();

  if (materialXFailure) {
    return failedBuild(`material-x's build failed\n${materialXFailure}`);
  }

  const { starCount } = await import('../../src/github.ts');
  process.env['MX_STAR_COUNT'] ??= String(starCount ?? '');

  const failure =
    (await astroBuild({})) ??
    (await run(['aube', 'exec', '--', 'pagefind', '--site', 'dist'])) ??
    (await astroBuild({ outDir: `${FIXTURE}/dist/site-astro` }, OFF)) ??
    (await astroBuild(
      { outDir: `${FIXTURE}/dist/spec-copy` },
      {
        SITE_SPEC_COPY: `${FIXTURE}/spec-copy`,
        ...FIXTURE_COPY,
      },
    )) ??
    (await astroBuild(
      { outDir: `${FIXTURE}/dist/roadmap` },
      { SITE_ROADMAP: `${FIXTURE}/roadmap`, ...OFF },
    )) ??
    (await astroBuild(
      { outDir: `${FIXTURE}/dist/packages` },
      { SITE_PACKAGES: `${FIXTURE}/packages`, ...OFF },
    )) ??
    (await astroBuild(
      { outDir: `${FIXTURE}/dist/projects` },
      {
        SITE_PROJECT_PAGE: resolve(ROOT, FIXTURE, 'project-page.astro'),
        ...OFF,
      },
    )) ??
    (await astroBuild(
      { root: FIXTURE, outDir: 'dist/pass' },
      { SNAPSHOT_FIXTURE: 'pass' },
    )) ??
    (await astroBuild(
      { root: FIXTURE, outDir: 'dist/pass-astro' },
      { SNAPSHOT_FIXTURE: 'pass', ...OFF },
    )) ??
    (await astroBuild(
      { root: FIXTURE, outDir: 'dist/fail-astro' },
      { SNAPSHOT_FIXTURE: 'fail', ...OFF },
    ));

  if (failure) {
    return failedBuild(failure);
  }

  return {
    failure: null,
    fixtureFailOutput: await astroBuild(
      { root: FIXTURE, outDir: 'dist/fail' },
      { SNAPSHOT_FIXTURE: 'fail' },
    ),
    roadmapFailOutput: await astroBuild(
      { outDir: `${FIXTURE}/dist/roadmap-fail` },
      { SITE_ROADMAP: `${FIXTURE}/roadmap-fail`, ...OFF },
    ),
    iconFailOutput: await astroBuild(
      { outDir: `${FIXTURE}/dist/icon-page` },
      { SITE_ICON_PAGE: resolve(ROOT, FIXTURE, 'icon-page.astro'), ...OFF },
    ),
    roadmapIconFailOutput: await astroBuild(
      { outDir: `${FIXTURE}/dist/roadmap-icon` },
      { SITE_ROADMAP: `${FIXTURE}/roadmap-icon`, ...OFF },
    ),
    contentFailOutput: await astroBuild(
      { outDir: `${FIXTURE}/dist/content-fail` },
      { SITE_COMPONENT_CONTENT: `${FIXTURE}/content-fail`, ...OFF },
    ),
    releaseFailOutput: await astroBuild(
      { outDir: `${FIXTURE}/dist/packages-released` },
      { SITE_PACKAGES: `${FIXTURE}/packages-released`, ...OFF },
    ),
    excerptFailOutput: await astroBuild(
      { outDir: `${FIXTURE}/dist/spec-copy-bare` },
      {
        SITE_SPEC_COPY: `${FIXTURE}/spec-copy-bare`,
        ...FIXTURE_COPY,
        ...OFF,
      },
    ),
    tilesFailOutput: await astroBuild(
      { outDir: `${FIXTURE}/dist/home-components-fail` },
      { SITE_HOME_COMPONENTS: `${FIXTURE}/home-components-fail.ts`, ...OFF },
    ),
    categoriesFailOutput: await astroBuild(
      { outDir: `${FIXTURE}/dist/categories-fail` },
      { SITE_COMPONENT_CATEGORIES: `${FIXTURE}/categories-fail.ts`, ...OFF },
    ),
  };
}

export async function setup(project: TestProject): Promise<void> {
  const shared = globalThis as typeof globalThis &
    Partial<Record<typeof BUILD, Promise<Builds>>>;

  shared[BUILD] ??= build();
  const { failure, ...outputs } = await shared[BUILD];
  project.provide('siteBuildFailure', failure);
  project.provide('fixtureFailOutput', outputs.fixtureFailOutput);
  project.provide('roadmapFailOutput', outputs.roadmapFailOutput);
  project.provide('iconFailOutput', outputs.iconFailOutput);
  project.provide('roadmapIconFailOutput', outputs.roadmapIconFailOutput);
  project.provide('contentFailOutput', outputs.contentFailOutput);
  project.provide('releaseFailOutput', outputs.releaseFailOutput);
  project.provide('excerptFailOutput', outputs.excerptFailOutput);
  project.provide('tilesFailOutput', outputs.tilesFailOutput);
  project.provide('categoriesFailOutput', outputs.categoriesFailOutput);
}
