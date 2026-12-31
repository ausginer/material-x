/**
 * Opens Vitest's page of drag's consumer project again and again in one Firefox,
 * and runs no test. Each opening is what a change of project does: it closes the
 * old page and its context, keeps the browser, and opens a page through Vitest's
 * own `_openBrowserPage`, until the page's orchestrator is connected. A crash
 * while a page opens is the one in both logs of #941, because only there is
 * Vitest's promise without a handler ("Unhandled Rejection").
 *
 *   MX_TEST_ENGINES=firefox DEBUG='pw:browser*' node open-pages.ts <openings>
 *
 * - `PROBE_HOLD`: how many ms Vitest's server holds back the two files through
 *   which the page's main script reaches `/@vite/client`, 0 by default. 300 gives
 *   the order that `force-crash.ts` forces, so the first page crashes.
 * - `PROBE_IMPORT_MAPS=off`: turns `dom.multiple_import_maps.enabled` off, which
 *   Vitest turns on.
 *
 * It prints one line at the end, or at the first crash, which ends the run with
 * exit 3: how many pages opened, and what the page that crashed had done. A page
 * that doesn't open in 30 s ends the run with exit 4.
 */
import { randomUUID } from 'node:crypto';
import { createVitest } from 'vitest/node';

const COUNT = Number(process.argv[2] ?? 100);

const vitest = await createVitest('test', {
  config: new URL('project-change.config.ts', import.meta.url).pathname,
  project: '0002/consumer/firefox',
  watch: false,
});
const project = vitest.projects.find(({ name }) => name.includes('consumer'))!;

// oxlint-disable-next-line typescript/no-explicit-any -- Vitest's internals
const internals = project as any;

await internals._initBrowserProvider();

const { provider } = internals.browser;

if (process.env['PROBE_IMPORT_MAPS'] === 'off') {
  provider.options.launchOptions = {
    ...provider.options.launchOptions,
    firefoxUserPrefs: { 'dom.multiple_import_maps.enabled': false },
  };
}

const HOLD = Number(process.env['PROBE_HOLD'] ?? 0);
let held = 0;

if (HOLD > 0) {
  internals.browser.vite.middlewares.stack.unshift({
    route: '',
    handle: (request: { url: string }, _: unknown, next: () => void) => {
      if (
        /\/(?:defineProperty-|vitest_internal_traces\.js)[^/]*\?v=/u.test(
          request.url,
        )
      ) {
        held += 1;
        setTimeout(next, HOLD);
      } else {
        next();
      }
    },
  });
}

const sessions = (vitest as any)._browserSessions;
let opened = 0;
let exitCode = 0;
let outcome = 'no crash';

for (; opened < COUNT && exitCode === 0; opened += 1) {
  const sessionId = randomUUID();
  const start = performance.now();
  const crash = Promise.withResolvers<Error>();
  const steps: string[] = [];
  const step = (name: string): void => {
    steps.push(`${name} at ${(performance.now() - start).toFixed(0)} ms`);
  };
  const crashed = crash.promise.then(() => 'crash' as const);
  const connected = internals
    ._openBrowserPage(sessionId, { reject: crash.resolve })
    .then(
      () => 'open' as const,
      (error: Error) => {
        step(`failed (${error.message.split('\n')[0]})`);
        return crashed;
      },
    );
  const late = new Promise<'late'>((resolve) => {
    setTimeout(resolve, 30_000, 'late').unref();
  });

  const result = await Promise.race([connected, crashed, late]);

  step(result);

  if (result !== 'open') {
    const page = provider.pages.get(sessionId);

    exitCode = result === 'crash' ? 3 : 4;
    outcome = `${new Date().toISOString()} ${result}, url ${page?.url()}, ${steps.join(', ')}`;
  }

  sessions.destroySession(sessionId);
  await Promise.race([
    provider.closeContexts(),
    new Promise((resolve) => {
      setTimeout(resolve, 5000).unref();
    }),
  ]);
  sessions.close(sessionId);
}

console.log(
  `OPENED ${opened} ${outcome}${HOLD > 0 ? `, ${held} files held ${HOLD} ms` : ''}`,
);
await Promise.race([
  vitest.close(),
  new Promise((resolve) => {
    setTimeout(resolve, 10_000).unref();
  }),
]);
process.exit(exitCode);
