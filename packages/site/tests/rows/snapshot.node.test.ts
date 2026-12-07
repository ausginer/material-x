/**
 * `repo:RD-143`'s rows on the site's pages, in the project's engine: the
 * serialized elements before their upgrade, with scripts off and with their
 * definitions held, against the upgraded page.
 */
import type { Browser, Page, ViewportSize } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MARKER } from '../../src/snapshot/page.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import { DIST, ENGINE, launchBrowser } from '../support/site.ts';
import {
  compareBoxes,
  compareWithUpgraded,
  defineAndRead,
  openState,
  readArrivalAnimations,
  SITE_ASTRO,
  type Difference,
  type LoadState,
} from '../support/snapshot.ts';

let browser: Browser;
let server: SiteServer;
let astroServer: SiteServer;

beforeAll(async () => {
  [browser, server, astroServer] = await Promise.all([
    launchBrowser(),
    serveSite(DIST),
    serveSite(SITE_ASTRO),
  ]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close(), astroServer.close()]);
});

/** Opens the site's page at `path`, or the page without the snapshot. */
function open(
  path: string,
  state: LoadState,
  viewport: ViewportSize,
  { isAstro = false }: Readonly<{ isAstro?: boolean }> = {},
): Promise<Page> {
  return openState(
    browser,
    `${(isAstro ? astroServer : server).url}${path}`,
    state,
    viewport,
  );
}

function compare(
  path: string,
  state: Exclude<LoadState, 'on'>,
  viewport: ViewportSize,
): Promise<Difference> {
  return compareWithUpgraded(browser, `${server.url}${path}`, state, viewport);
}

/** The page's HTML, as the server sends it. */
async function fetchPage(path: string): Promise<string> {
  return await (await fetch(`${server.url}${path}`)).text();
}

const WIDE = { width: 1280, height: 800 } as const;
const NARROW = { width: 412, height: 800 } as const;

/** The site's link elements, by a selector of the instances that it draws. */
const LINKS = [
  { name: 'mx-link-button', selector: 'mx-top-app-bar > mx-link-button' },
  { name: 'mx-link-fab', selector: 'mx-navigation-rail > mx-link-fab' },
  {
    name: 'mx-navigation-item',
    selector: 'mx-navigation-rail > mx-navigation-item',
  },
] as const;

type Link = Readonly<{
  /** The host's accessibility tree, as Playwright writes it. */
  tree: string;
  /** The anchor's attributes, but its class and part. */
  attributes: Readonly<Record<string, string>>;
}>;

async function readLinks(page: Page, selector: string): Promise<Link[]> {
  const hosts = await page.locator(selector).all();

  return await Promise.all(
    hosts.map(async (host) => ({
      tree: await host.ariaSnapshot(),
      attributes: await host.evaluate((element) =>
        Object.fromEntries(
          [...element.shadowRoot!.querySelector('a')!.attributes]
            .filter(({ name }) => name !== 'class' && name !== 'part')
            .map(({ name, value }) => [name, value]),
        ),
      ),
    })),
  );
}

/**
 * The element that each Tab reaches from the start of the page, as the
 * host's name and index among the hosts of that name, until the focus
 * leaves the page or comes back.
 */
async function readTabOrder(page: Page): Promise<string[]> {
  const order: string[] = [];

  for (let step = 0; step < 40; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each Tab moves the focus
    await page.keyboard.press('Tab');
    // oxlint-disable-next-line no-await-in-loop -- read after that Tab
    const focused = await page.evaluate(() => {
      const element = document.activeElement;

      if (!element || element === document.body) {
        return null;
      }

      const index = [...document.querySelectorAll(element.localName)].indexOf(
        element,
      );
      return `${element.localName} #${index}`;
    });

    if (!focused || order.includes(focused)) {
      break;
    }

    order.push(focused);
  }

  return order;
}

describe('PL-1: a link before the upgrade', () => {
  for (const path of ['', 'components/']) {
    for (const state of ['off', 'held'] as const) {
      describe(`/${path}, ${state}`, () => {
        // A constant binding, which the rows of the loop below read.
        const pages: Partial<Record<'before' | 'after', Page>> = {};

        beforeAll(async () => {
          [pages.before, pages.after] = await Promise.all([
            open(path, state, WIDE),
            open(path, 'on', WIDE),
          ]);
        });

        afterAll(async () => {
          await Promise.all([
            pages.before!.context().close(),
            pages.after!.context().close(),
          ]);
        });

        for (const { name, selector } of LINKS) {
          it(`should give each ${name} the link and the anchor that it has once upgraded`, async () => {
            const links = await readLinks(pages.before!, selector);

            expect(links.length).toBeGreaterThan(0);
            expect(links.every(({ tree }) => tree.startsWith('- link'))).toBe(
              true,
            );
            await expect(readLinks(pages.after!, selector)).resolves.toEqual(
              links,
            );
          });
        }

        it('should reach each link once with Tab, in the upgraded order', async () => {
          const order = await readTabOrder(pages.before!);

          for (const { name } of LINKS) {
            expect(order.some((stop) => stop.startsWith(`${name} `))).toBe(
              true,
            );
          }

          await expect(readTabOrder(pages.after!)).resolves.toEqual(order);
        });
      });
    }
  }

  it("should give a selected navigation item's anchor aria-current, scripts off", async () => {
    const page = await open('components/', 'off', WIDE);

    try {
      await expect(
        page
          .locator('mx-navigation-rail > mx-navigation-item[selected]')
          .evaluate((element) =>
            element
              .shadowRoot!.querySelector('a')!
              .getAttribute('aria-current'),
          ),
      ).resolves.toBe('page');
    } finally {
      await page.context().close();
    }
  });

  for (const state of ['off', 'held'] as const) {
    for (const [{ selector }, viewport] of [
      [LINKS[0], WIDE],
      [LINKS[1], WIDE],
      [LINKS[2], WIDE],
      [
        {
          name: 'mx-navigation-item',
          selector: 'mx-navigation-bar > mx-navigation-item',
        },
        NARROW,
      ],
    ] as const) {
      for (const how of ['click', 'Enter'] as const) {
        it(`should follow the href of ${selector} on ${how}, ${state}`, async () => {
          const page = await open('components/', state, viewport);

          try {
            // The last one of the site: the first item leads to the page
            // itself.
            const host = page
              .locator(`${selector}[href^="/material-x/"]`)
              .last();
            const href = await host.evaluate(
              (element) => element.shadowRoot!.querySelector('a')!.href,
            );

            expect(href).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/material-x\//u);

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

/** Each root's tree, by its host's name and index, in tree order. */
function readRoots(page: Page): Promise<Array<readonly [string, string]>> {
  return page.evaluate(() => {
    const roots: Array<readonly [string, string]> = [];
    const counts = new Map<string, number>();
    const walk = (root: Document | ShadowRoot) => {
      for (const element of root.querySelectorAll('*')) {
        if (element.shadowRoot) {
          const index = counts.get(element.localName) ?? 0;
          counts.set(element.localName, index + 1);
          roots.push([
            `${element.localName} #${index}`,
            element.shadowRoot.getHTML(),
          ]);
          walk(element.shadowRoot);
        }
      }
    };

    walk(document);
    return roots;
  });
}

describe('PL-2: one tree', () => {
  for (const path of ['', 'components/']) {
    it(`should upgrade each root of /${path} to the root of the page without the snapshot`, async () => {
      const [serialized, astro] = await Promise.all([
        open(path, 'on', WIDE),
        open(path, 'on', WIDE, { isAstro: true }),
      ]);

      try {
        const roots = await readRoots(serialized);

        expect(roots.length).toBeGreaterThan(0);
        await expect(readRoots(astro)).resolves.toEqual(roots);
      } finally {
        await Promise.all([
          serialized.context().close(),
          astro.context().close(),
        ]);
      }
    });
  }
});

describe('PL-3: no jump and no flash', () => {
  for (const path of ['', 'components/']) {
    for (const width of [412, 800, 1280]) {
      for (const state of ['off', 'held'] as const) {
        it(`should draw /${path} at ${width}px, ${state}, as upgraded`, async () => {
          await expect(
            compare(path, state, {
              width,
              height: 900,
            }),
          ).resolves.toEqual({ animations: [], boxes: [], images: [] });
        });
      }
    }
  }

  it('should run no transition on a host or in a root of / while it arrives in parts, scripts off', async () => {
    await expect(readArrivalAnimations(browser, DIST, '')).resolves.toEqual([]);
  });
});

describe('PL-4: the upgrade', () => {
  for (const { name, selector } of LINKS) {
    // Firefox doesn't delegate `focus()` from the navigation item's
    // `display: contents` host, which forwards no focus (#622).
    const isFailing = name === 'mx-navigation-item' && ENGINE === 'firefox';

    (isFailing ? it.fails : it)(
      `should keep the focus on a serialized ${name}'s anchor across its upgrade${isFailing ? ', and fails in Firefox (#622)' : ''}`,
      async () => {
        const page = await open('', 'held', WIDE);

        try {
          const host = page.locator(selector).last();
          await host.evaluate((element) => {
            element.shadowRoot!.querySelector('a')!.focus();
          });
          await page.evaluate(() => window.__release!('containers'));
          await page.evaluate(() => Promise.resolve());

          await expect(
            host.evaluate((element) => {
              const anchor = element.shadowRoot!.querySelector('a');
              const isKept =
                document.activeElement === element &&
                element.shadowRoot!.activeElement === anchor;
              // The focus moves to an element outside the host, so that only
              // the upgraded root's delegation can bring it back to the
              // anchor.
              const outside = document.createElement('button');
              document.body.append(outside);
              outside.focus();
              const isCleared =
                document.activeElement === outside &&
                element.shadowRoot!.activeElement === null;
              (element as HTMLElement).focus();
              const isDelegated =
                document.activeElement === element &&
                element.shadowRoot!.activeElement === anchor;
              outside.remove();

              return { isKept, isCleared, isDelegated };
            }),
          ).resolves.toEqual({
            isKept: true,
            isCleared: true,
            isDelegated: true,
          });
        } finally {
          await page.context().close();
        }
      },
    );
  }

  for (const path of ['', 'components/']) {
    for (const width of [800, 1280]) {
      for (const order of ['containers', 'items'] as const) {
        it(`should keep the layout of /${path} at ${width}px with the ${order} defined first`, async () => {
          const page = await open(path, 'held', { width, height: 900 });

          try {
            const { animations, before, microtasks, frame, names } =
              await defineAndRead(page, order);

            expect(names.length).toBeGreaterThan(0);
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
    }
  }
});

describe('PL-6: the site', () => {
  /**
   * Each element whose marker in the page differs from its marker in the
   * page's HTML, as the browser parses it without the declarative roots: the
   * custom states that a script wrote before the element upgraded.
   */
  function readMarkerChanges(page: Page, html: string): Promise<string[]> {
    return page.evaluate(
      ([written, marker]) => {
        const parsed = new DOMParser().parseFromString(written, 'text/html');
        const live = [...document.querySelectorAll('*')];
        const built = [...parsed.querySelectorAll('*')].filter(
          (element) => !element.matches('template[shadowrootmode]'),
        );

        return live.flatMap((element, index) => {
          const now = element.getAttribute(marker);
          const was = built[index]?.getAttribute(marker);

          return now === was
            ? []
            : [`${element.localName}: ${was} became ${now}`];
        });
      },
      [html, MARKER] as const,
    );
  }

  for (const path of ['', 'components/']) {
    for (const width of [412, 1280] as const) {
      it(`should write no element's state on /${path} at ${width}px before the elements upgrade`, async () => {
        const page = await open(path, 'held', {
          width,
          height: 900,
        });

        try {
          const html = await fetchPage(path);

          await expect(readMarkerChanges(page, html)).resolves.toEqual([]);
        } finally {
          await page.context().close();
        }
      });
    }
  }
});
