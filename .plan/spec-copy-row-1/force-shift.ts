/**
 * Forces one case of #753's cause in the site's rows: the images that a row
 * refuses fail between the press and the release of a click, so the page moves
 * under the pointer and the release misses the button. A preload of the run,
 * from `packages/site`:
 *
 *   FORCE_SHIFT_LOG=/tmp/force-shift.log MX_TEST_ENGINES=webkit \
 *   NODE_OPTIONS="--import=$PWD/../../.plan/spec-copy-row-1/force-shift.ts" \
 *   aube exec just test tests/rows/spec-page.node.test.ts -t "should copy the token"
 *
 * Unforced, the press or the release misses the button when it arrives after
 * the images collapse and before WebKit's scroll anchoring moves the page back,
 * which is less than a frame. The probe forces the release's case alone, and
 * keeps the page moved until the release: it turns scroll anchoring off, holds
 * each image's refusal after the page's load until a `mousedown`, and keeps the
 * button down for `HOLD` ms. It changes no wait of the row. Vitest hides what a
 * passing row prints, so the probe appends what it did to `FORCE_SHIFT_LOG`.
 */
import { appendFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { BrowserContext, Page, Route } from 'playwright';

const { webkit } = createRequire(
  new URL('../../packages/site/package.json', import.meta.url),
)('playwright') as typeof import('playwright');

const HOLD = 300;
const LOG = process.env['FORCE_SHIFT_LOG']!;

function holdClicks(page: Page): void {
  const locate = page.locator.bind(page);
  page.locator = (...args) => {
    const locator = locate(...args);
    const click = locator.click.bind(locator);
    locator.click = (options) => click({ delay: HOLD, ...options });

    return locator;
  };
}

async function force(context: BrowserContext): Promise<void> {
  const held: Array<() => void> = [];
  let isLoaded = false;
  let isPressed = false;

  context.on('page', (page) => {
    holdClicks(page);
    page.on('load', () => {
      isLoaded = true;
    });
  });
  await context.exposeBinding('__log', (_source, entry: string) => {
    appendFileSync(LOG, `${entry}\n`);

    if (entry.startsWith('mousedown')) {
      isPressed = true;
      appendFileSync(LOG, `${held.length} refusals held until the press\n`);

      for (const release of held.splice(0)) {
        release();
      }
    }
  });
  await context.addInitScript(() => {
    const { __log: log } = window as unknown as {
      __log(entry: string): Promise<void>;
    };

    addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.setProperty('overflow-anchor', 'none');
    });

    for (const type of ['mousedown', 'mouseup', 'click']) {
      addEventListener(
        type,
        ({ target }) => {
          void log(`${type} on ${(target as Element).localName}`);
        },
        { capture: true },
      );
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
