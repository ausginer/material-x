/**
 * Repeats, in one Vitest process and one Firefox, the change of project at which
 * the page crashed in both occurrences of #941: from drag's `shipped` project to
 * its `consumer` project. Each pair of projects is a copy of the two that
 * `packages/drag/vitest.config.ts` has, so the pages, the servers and the
 * hand-over of the browser are the suite's own.
 *
 * - `PROBE_PAIRS`: how many pairs, 20 by default.
 * - `PROBE_CONSUMER`: the consumer project's file, without its suffix,
 *   `sortable` by default, which the suite loads first. Only its first test
 *   runs.
 * - `PROBE_HISTORY=1`: the suite's Firefox projects that come before the change
 *   run first, once, in the same Firefox.
 *
 * The consumer project doesn't build drag, as the suite's does, so that several
 * runs can share one checkout: build drag first, with `just _test-builds`.
 */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { UserConfig } from 'vite';
import { defineConfig } from 'vitest/config';
import {
  createDragTestConfig,
  DRAG_CONSUMER,
  DRAG_SHIPPED_BROWSER_TESTS,
} from '../../../.scripts/vitest/vitest-config.ts';
import { dragBrowserCommands } from '../../../packages/drag/tests/support/commands.node.ts';
import workspaceConfig from '../../../vitest.config.ts';

const PAIRS = Number(process.env['PROBE_PAIRS'] ?? 20);
const CONSUMER = process.env['PROBE_CONSUMER'] ?? 'sortable';
const HISTORY = process.env['PROBE_HISTORY'] === '1';

const root = new URL('../../../packages/drag/', import.meta.url);

/** The suite's own projects, read again for each copy, because Vitest edits them. */
function readProject(name: string): UserConfig {
  const { test } = createDragTestConfig(
    root,
    dragBrowserCommands,
    DRAG_SHIPPED_BROWSER_TESTS,
    undefined,
    DRAG_CONSUMER,
  );
  const project = (test!.projects as UserConfig[]).find(
    (candidate) => candidate.test!.name === name,
  );

  if (!project) {
    throw new Error(`No project ${name}: set MX_TEST_ENGINES=firefox`);
  }

  return project;
}

/** What the suite runs in Firefox before the change, in its order. */
async function readHistory(): Promise<UserConfig[]> {
  const config = (await workspaceConfig({
    command: 'serve',
    mode: 'test',
  })) as UserConfig;
  const projects = config.test!.projects as UserConfig[];
  const end = projects.findIndex(
    ({ test }) => test!.name === 'shipped/drag/firefox',
  );

  return projects
    .slice(0, end)
    .filter(({ test }) => String(test!.name).endsWith('/firefox'));
}

const history = HISTORY ? await readHistory() : [];

function copy(name: string, order: number, include?: string[]): UserConfig {
  const project = readProject(name);

  return {
    ...project,
    test: {
      ...project.test,
      name: `${String(order).padStart(4, '0')}/${name}`,
      include: include ?? project.test!.include!,
      ...(include && {
        globalSetup: [],
        provide: { buildFailure: null },
        setupFiles: [
          ...(project.test!.setupFiles as string[]),
          fileURLToPath(new URL('first-test-only.ts', import.meta.url)),
        ],
      }),
      sequence: {
        ...project.test!.sequence,
        groupOrder: history.length + order,
      },
    },
  };
}

export default defineConfig({
  root: fileURLToPath(root),
  test: {
    projects: [
      ...history.map((project, index) => ({
        ...project,
        test: {
          ...project.test,
          sequence: { ...project.test!.sequence, groupOrder: index + 1 },
        },
      })),
      ...Array.from({ length: PAIRS }, (_, pair) => [
        copy('shipped/firefox', pair * 2 + 1),
        copy('consumer/firefox', pair * 2 + 2, [
          `tests/${CONSUMER}.browser.test.ts`,
        ]),
      ]).flat(),
    ],
    attachmentsDir: resolve(
      fileURLToPath(root),
      '../../node_modules/.cache/firefox-page-crash',
    ),
  },
});
