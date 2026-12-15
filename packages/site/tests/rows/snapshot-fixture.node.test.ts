/**
 * `repo:RD-143`'s rows on the snapshot's fixture, in the project's engine:
 * the link elements and the contexts that the site's pages don't hold, the
 * popover that an element opens on its connection, and PL-4's witness.
 */
import { resolve } from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { serveSite, type SiteServer } from '../support/serve.ts';
import { launchBrowser } from '../support/site.ts';
import {
  BUILDS,
  compareBoxes,
  compareWithUpgraded,
  defineAndRead,
  FIXTURE_BASE,
  openState,
  readArrivalAnimations,
  settle,
  type Difference,
  type LoadState,
} from '../support/snapshot.ts';

let browser: Browser;
let server: SiteServer;
let astroServer: SiteServer;

beforeAll(async () => {
  [browser, server, astroServer] = await Promise.all([
    launchBrowser(),
    serveSite(resolve(BUILDS, 'pass'), FIXTURE_BASE),
    serveSite(resolve(BUILDS, 'pass-astro'), FIXTURE_BASE),
  ]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close(), astroServer.close()]);
});

const VIEWPORT = { width: 1280, height: 900 } as const;

function compare(
  path: string,
  state: Exclude<LoadState, 'on'>,
): Promise<Difference> {
  return compareWithUpgraded(browser, `${server.url}${path}`, state, VIEWPORT);
}

/** Opens the fixture's page at `path`, or the page without the snapshot. */
function open(
  path: string,
  state: LoadState,
  { isAstro = false }: Readonly<{ isAstro?: boolean }> = {},
): Promise<Page> {
  return openState(
    browser,
    `${(isAstro ? astroServer : server).url}${path}`,
    state,
    VIEWPORT,
  );
}

const LINKS = ['mx-link-icon-button', 'mx-link-card', 'mx-list-link-item'];

type Link = Readonly<{
  tree: string;
  attributes: Readonly<Record<string, string>>;
}>;

async function readLinks(page: Page, name: string): Promise<Link[]> {
  return await Promise.all(
    (await page.locator(name).all()).map(async (host) => ({
      tree: await host.ariaSnapshot(),
      attributes: await host.evaluate((element) =>
        Object.fromEntries(
          [...element.shadowRoot!.querySelector('a')!.attributes]
            .filter(
              ({ name: attribute }) => !['class', 'part'].includes(attribute),
            )
            .map(({ name: attribute, value }) => [attribute, value]),
        ),
      ),
    })),
  );
}

async function readTabOrder(page: Page): Promise<string[]> {
  const order: string[] = [];

  for (let step = 0; step < 10; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each Tab moves the focus
    await page.keyboard.press('Tab');
    // oxlint-disable-next-line no-await-in-loop -- read after that Tab
    const focused = await page.evaluate(() => {
      const element = document.activeElement;

      return element && element !== document.body
        ? `${element.localName} #${[...document.querySelectorAll(element.localName)].indexOf(element)}`
        : null;
    });

    if (!focused || order.includes(focused)) {
      break;
    }

    order.push(focused);
  }

  return order;
}

describe('PL-1: a link before the upgrade, on the fixture', () => {
  for (const state of ['off', 'held'] as const) {
    describe(state, () => {
      // A constant binding, which the rows of the loop below read.
      const pages: Partial<Record<'before' | 'after', Page>> = {};

      beforeAll(async () => {
        [pages.before, pages.after] = await Promise.all([
          open('links/', state),
          open('links/', 'on'),
        ]);
      });

      afterAll(async () => {
        await Promise.all([
          pages.before!.context().close(),
          pages.after!.context().close(),
        ]);
      });

      for (const name of LINKS) {
        it(`should give each ${name} the link and the anchor that it has once upgraded`, async () => {
          const links = await readLinks(pages.before!, name);

          expect(links.length).toBeGreaterThan(0);
          expect(links.every(({ tree }) => tree.startsWith('- link'))).toBe(
            true,
          );
          await expect(readLinks(pages.after!, name)).resolves.toEqual(links);
        });
      }

      it("should give the anchors the host's download, target, aria-label and aria-current", async () => {
        await expect(
          pages.before!.evaluate(() =>
            [
              ['mx-link-icon-button', 'download'],
              ['mx-link-icon-button', 'target'],
              ['mx-link-icon-button', 'aria-label'],
              ['mx-list-link-item[selected]', 'aria-current'],
              ['mx-list-link-item[target]', 'target'],
            ].map(([selector, attribute]) =>
              document
                .querySelector(selector!)!
                .shadowRoot!.querySelector('a')!
                .getAttribute(attribute!),
            ),
          ),
        ).resolves.toEqual([
          'report.txt',
          '_blank',
          'Download the report',
          'page',
          '_self',
        ]);
      });

      it('should reach each link once with Tab, in the upgraded order', async () => {
        const order = await readTabOrder(pages.before!);

        expect(order).toEqual([
          'mx-link-icon-button #0',
          'mx-link-card #0',
          'mx-list-link-item #0',
          'mx-list-link-item #1',
        ]);
        await expect(readTabOrder(pages.after!)).resolves.toEqual(order);
      });
    });

    for (const selector of ['mx-link-card', 'mx-list-link-item[target]']) {
      for (const how of ['click', 'Enter'] as const) {
        it(`should follow the href of ${selector} on ${how}, ${state}`, async () => {
          const page = await open('links/', state);

          try {
            const host = page.locator(selector);
            const href = await host.evaluate(
              (element) => element.shadowRoot!.querySelector('a')!.href,
            );

            if (how === 'click') {
              await host.click();
            } else {
              await host.evaluate((element) => {
                element.shadowRoot!.querySelector('a')!.focus();
              });
              await page.keyboard.press('Enter');
            }

            await page.waitForURL(href);
          } finally {
            await page.context().close();
          }
        });
      }
    }
  }
});

describe('PL-2: one tree, on the fixture', () => {
  for (const path of ['links/', 'contexts/', 'edge/']) {
    it(`should upgrade each root of /${path} to the root of the page without the snapshot`, async () => {
      const read = (page: Page) =>
        page.evaluate(() =>
          [...document.querySelectorAll('*')]
            .filter((element) => element.shadowRoot)
            .map((element) => element.shadowRoot!.getHTML()),
        );
      const [serialized, astro] = await Promise.all([
        open(path, 'on'),
        open(path, 'on', { isAstro: true }),
      ]);

      try {
        const roots = await read(serialized);

        expect(roots.length).toBeGreaterThan(0);
        await expect(read(astro)).resolves.toEqual(roots);
      } finally {
        await Promise.all([
          serialized.context().close(),
          astro.context().close(),
        ]);
      }
    });
  }
});

describe('PL-3: no jump and no flash, on the fixture', () => {
  for (const path of ['links/', 'contexts/', 'edge/']) {
    for (const state of ['off', 'held'] as const) {
      it(`should draw /${path}, ${state}, as upgraded`, async () => {
        await expect(compare(path, state)).resolves.toEqual({
          animations: [],
          boxes: [],
          images: [],
        });
      });
    }
  }

  it('should run no transition on a host or in a root of /contexts/ while it arrives in parts, scripts off', async () => {
    await expect(
      readArrivalAnimations(
        browser,
        resolve(BUILDS, 'pass'),
        'contexts/',
        FIXTURE_BASE,
      ),
    ).resolves.toEqual([]);
  });

  it("should draw the elevated link button's shadow before the upgrade", async () => {
    const read = (page: Page) =>
      page
        .locator('mx-link-button[color="elevated"]')
        .evaluate(
          (element) =>
            getComputedStyle(element.shadowRoot!.querySelector('a')!).boxShadow,
        );
    const [before, after] = await Promise.all([
      open('edge/', 'off'),
      open('edge/', 'on'),
    ]);

    try {
      const shadow = await read(before);

      expect(shadow).not.toBe('none');
      await expect(read(after)).resolves.toBe(shadow);
    } finally {
      await Promise.all([before.context().close(), after.context().close()]);
    }
  });
});

describe('PL-4: the upgrade, on the fixture', () => {
  for (const order of ['containers', 'items'] as const) {
    it(`should keep the layout of /contexts/ with the ${order} defined first`, async () => {
      const page = await open('contexts/', 'held');

      try {
        const { animations, before, microtasks, frame } = await defineAndRead(
          page,
          order,
        );

        expect({
          animations,
          microtasks: compareBoxes(before, microtasks),
          frame: compareBoxes(before, frame),
        }).toEqual({ animations: [], microtasks: [], frame: [] });
      } finally {
        await page.context().close();
      }
    });
  }

  it('should find the element that writes its state in a later task, and only it', async () => {
    const page = await open('edge/', 'held');

    try {
      const { before, microtasks } = await defineAndRead(page, 'containers');

      expect(compareBoxes(before, microtasks)).toEqual(['x-late #0']);
    } finally {
      await page.context().close();
    }
  });
});

describe('#741: the marks of a checked and an indeterminate checkbox, on the fixture', () => {
  /** The animations recorded so far, after `frames` more frames. */
  const recordedAfter = (page: Page, frames: number) =>
    page.evaluate(async (count) => {
      for (let frame = 0; frame < count; frame += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one frame a turn
        await new Promise((resolve) => {
          requestAnimationFrame(resolve);
        });
      }

      return [...window.__recorded!].sort();
    }, frames);

  it("should run no animation in either box's root before the definitions load", async () => {
    const page = await openState(
      browser,
      `${server.url}checkbox/`,
      'held',
      VIEWPORT,
      { isRecording: true },
    );

    try {
      // Past the reveal's duration, at 60 frames a second.
      await expect(recordedAfter(page, 30)).resolves.toEqual([]);
    } finally {
      await page.context().close();
    }
  });

  it("should run no animation in either box's root from the upgrade until the page rests", async () => {
    const page = await openState(
      browser,
      `${server.url}checkbox/`,
      'held',
      VIEWPORT,
      { isRecording: true },
    );

    try {
      await page.evaluate(() => {
        window.__recorded!.clear();
        window.__release!('containers');
      });
      await settle(page);

      await expect(recordedAfter(page, 30)).resolves.toEqual([]);
    } finally {
      await page.context().close();
    }
  });
});

describe('PL-7: a popover that an element opens on its connection', () => {
  for (const state of ['off', 'on'] as const) {
    it(`should be ${state === 'off' ? 'closed before' : 'open after'} the upgrade`, async () => {
      const page = await open('edge/', state);

      try {
        await expect(
          page.locator('x-pop').evaluate((element) => {
            const tip = element.shadowRoot!.querySelector('.tip')!;
            return {
              isOpen: tip.matches(':popover-open'),
              width: tip.getBoundingClientRect().width,
            };
          }),
        ).resolves.toEqual(
          state === 'off'
            ? { isOpen: false, width: 0 }
            : { isOpen: true, width: 10 },
        );
      } finally {
        await page.context().close();
      }
    });
  }
});
