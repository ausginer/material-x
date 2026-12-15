/**
 * Forces #753's cause in the site's rows: the images that a row refuses fail
 * between the press and the release of a click, so their boxes collapse while
 * the button is down. A preload of the run, from `packages/site`:
 *
 *   MX_TEST_ENGINES=webkit \
 *   NODE_OPTIONS="--import=$PWD/../../.plan/spec-copy-row-1/force-shift.ts" \
 *   aube exec just test tests/rows/spec-page.node.test.ts -t "should copy the token"
 *
 * It holds each image's refusal after the page's load until a `mousedown`, and
 * keeps the page's main thread busy in that `mousedown`, so that the failures
 * are waiting when the release arrives. It changes no wait of the row. Vitest
 * hides what a passing row prints, so the probe appends what it did to
 * `FORCE_SHIFT_LOG`.
 */
import { appendFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { BrowserContext, Route } from 'playwright';

const { webkit } = createRequire(
  new URL('../../packages/site/package.json', import.meta.url),
)('playwright') as typeof import('playwright');

const BUSY = 300;
const LOG = process.env['FORCE_SHIFT_LOG']!;

async function force(context: BrowserContext): Promise<void> {
  const held: Array<() => void> = [];
  let isLoaded = false;
  let isPressed = false;

  context.on('page', (page) => {
    page.on('load', () => {
      isLoaded = true;
    });
  });
  await context.exposeBinding('__pressed', () => {
    isPressed = true;
    appendFileSync(LOG, `${held.length} refusals at the press\n`);

    for (const release of held.splice(0)) {
      release();
    }
  });
  await context.addInitScript((busy) => {
    addEventListener(
      'mousedown',
      () => {
        void (window as unknown as { __pressed(): Promise<void> }).__pressed();
        const end = performance.now() + busy;

        while (performance.now() < end) {
          // The failures and the release arrive meanwhile.
        }
      },
      { capture: true },
    );

    for (const type of ['mouseup', 'click']) {
      addEventListener(
        type,
        ({ target }) => {
          console.log(
            `force-shift: ${type} on ${(target as Element).localName}`,
          );
        },
        { capture: true },
      );
    }
  }, BUSY);
  context.on('console', (message) => {
    if (message.text().startsWith('force-shift')) {
      appendFileSync(LOG, `${message.text()}\n`);
    }
  });

  const route = context.route.bind(context);
  context.route = (url, handler, options) =>
    route(
      url,
      (request: Route, ...rest) => {
        const abort = request.abort.bind(request);
        request.abort = async (code) => {
          if (
            isLoaded &&
            !isPressed &&
            request.request().resourceType() === 'image'
          ) {
            await new Promise<void>((resolve) => {
              held.push(resolve);
            });
          }

          await abort(code);
        };

        return handler(request, ...rest);
      },
      options,
    );
}

const launch = webkit.launch.bind(webkit);
webkit.launch = async (options) => {
  const browser = await launch(options);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (contextOptions) => {
    const context = await newContext(contextOptions);
    await force(context);
    return context;
  };

  return browser;
};
