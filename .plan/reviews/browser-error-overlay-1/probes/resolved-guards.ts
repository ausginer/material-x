/**
 * Prints, for every browser project of the root configuration, whether its
 * resolved configuration carries both guards of #599: the orchestrator script
 * that hides `vite-error-overlay`, and `no-error-overlay.browser.ts` as its first
 * setup file. It runs no test. Usage, from the repository root:
 * `MX_TEST_ENGINES=chromium,firefox,webkit,safari MX_TEST_VISUAL=1 node <this file>`
 */
import { createVitest } from 'vitest/node';

const vitest = await createVitest('test', { watch: false });
let browserProjects = 0;
let missing = 0;

for (const project of vitest.projects) {
  const { browser, setupFiles } = project.config;

  if (!browser.enabled) {
    continue;
  }

  browserProjects += 1;
  const orchestrator = (browser.orchestratorScripts ?? []).some(
    (script) =>
      typeof script.content === 'string' &&
      script.content.includes(
        'vite-error-overlay { display: none !important; }',
      ),
  );
  const firstSetup =
    setupFiles[0]?.endsWith('no-error-overlay.browser.ts') ?? false;

  if (!orchestrator || !firstSetup) {
    missing += 1;
  }

  console.log(
    `${project.name}: orchestrator guard ${orchestrator}, first setup file ${firstSetup}, setup files ${setupFiles.length}`,
  );
}

console.log(
  `${browserProjects} browser projects, ${missing} without both guards`,
);
await vitest.close();
