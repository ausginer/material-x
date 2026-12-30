/**
 * The snapshot's rest with a sheet's infinite CSS animation (`repo:RD-175`):
 * rows CR1, CR2 and CR4 of `.plan/site-components-1/site-components-plan.md`,
 * in the project's engine. CR3 is the snapshot's rows of the same bytes, with
 * the indicators' pages in the build.
 */
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { checkRest } from '../../src/snapshot/page.ts';
import '../support/require-build.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import { DIST, launchBrowser, openPage } from '../support/site.ts';
import { openState } from '../support/snapshot.ts';

/** The snapshot's bound, `src/snapshot/snapshot.ts`'s. */
const BOUND = 10_000;

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

type Rest = Readonly<{
  runningAnimations: readonly string[];
  /** The time that the check took, in ms. */
  took: number;
}>;

/** Runs the rest check on `page` with `bound`. */
async function readRest(page: Page, bound: number): Promise<Rest> {
  const start = Date.now();
  const { runningAnimations } = await page.evaluate(checkRest, bound);

  return { runningAnimations, took: Date.now() - start };
}

/**
 * The count of the sheets' infinite CSS animations that run on `page`, in the
 * document and in every shadow root.
 */
function countEndless(page: Page): Promise<number> {
  return page.evaluate(() => {
    const roots: Array<Document | ShadowRoot> = [document];

    for (const root of roots) {
      for (const element of root.querySelectorAll('*')) {
        if (element.shadowRoot) {
          roots.push(element.shadowRoot);
        }
      }
    }

    return roots
      .flatMap((root) => root.getAnimations())
      .filter(
        (animation) =>
          animation instanceof CSSAnimation &&
          animation.playState === 'running' &&
          animation.effect?.getComputedTiming().iterations === Infinity,
      ).length;
  });
}

describe('CR1: rest with an infinite CSS animation', () => {
  /** The rest check on `path`, and the count of the sheets' infinite animations. */
  async function readPageRest(path: string) {
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
    });

    try {
      await page.goto(`${server.url}${path}`);
      const rest = await readRest(page, BOUND);

      return { ...rest, endless: await countEndless(page) };
    } finally {
      await page.context().close();
    }
  }

  for (const path of [
    'material-x/components/',
    'material-x/components/loading-indicator/',
    'material-x/components/progress-indicators/',
  ]) {
    it(`should report rest on /${path} before the bound, while its indicators run`, async () => {
      const { runningAnimations, took, endless } = await readPageRest(path);

      expect(endless).toBeGreaterThan(0);
      expect(runningAnimations).toEqual([]);
      expect(took).toBeLessThan(BOUND);
    });
  }
});

describe('CR2: every other animation still holds off rest', () => {
  /** A page of `body` with an infinite CSS animation beside it. */
  async function openFixture(body: string): Promise<Page> {
    const page = await openPage(browser);
    await page.setContent(`<style>
  @keyframes turn { to { rotate: 1turn; } }
  @keyframes fade { from { opacity: 0; } }
  .endless { animation: turn 1s linear infinite; }
  .finite { animation: fade 800ms; }
  .moved {
    transition: translate 800ms;
    @starting-style { translate: 40px; }
  }
</style>
<div class="endless">endless</div>
${body}`);

    return page;
  }

  it('should report rest only once a finite transition and a finite CSS animation have ended', async () => {
    const page = await openFixture(
      '<div class="finite">finite</div><div class="moved">moved</div>',
    );

    try {
      const rest = await readRest(page, BOUND);
      const left = await page.evaluate(() =>
        document.getAnimations().map((animation) => animation.constructor.name),
      );

      expect(rest.runningAnimations).toEqual([]);
      expect(left).toEqual(['CSSAnimation']);
    } finally {
      await page.context().close();
    }
  });

  /**
   * A page whose element's shadow root runs `body`'s nodes, with the same
   * classes in the root's own sheet as the document's.
   */
  async function openShadowFixture(body: string): Promise<Page> {
    const page = await openPage(browser);
    await page.setContent(`<div class="host"></div>
<script>
  document.querySelector('.host').attachShadow({ mode: 'open' }).innerHTML = \`<style>
  @keyframes turn { to { rotate: 1turn; } }
  @keyframes fade { from { opacity: 0; } }
  .endless { animation: turn 1s linear infinite; }
  .finite { animation: fade 800ms; }
  .moved {
    transition: translate 800ms;
    @starting-style { translate: 40px; }
  }
</style>
${body}\`;
</script>`);

    return page;
  }

  /** The class names of the constructors of the shadow root's animations. */
  function readShadowAnimations(page: Page): Promise<string[]> {
    return page.evaluate(() =>
      document
        .querySelector('.host')!
        .shadowRoot!.getAnimations()
        .map((animation) => animation.constructor.name),
    );
  }

  it("should report rest only once a finite transition and a finite CSS animation on a shadow root's nodes have ended", async () => {
    const page = await openShadowFixture(
      '<div class="endless">endless</div><div class="finite">finite</div><div class="moved">moved</div>',
    );

    try {
      const rest = await readRest(page, BOUND);

      expect(rest.runningAnimations).toEqual([]);
      await expect(readShadowAnimations(page)).resolves.toEqual([
        'CSSAnimation',
      ]);
    } finally {
      await page.context().close();
    }
  });

  it("should report rest before its bound while an infinite CSS animation runs on a shadow root's node", async () => {
    const page = await openShadowFixture('<div class="endless">endless</div>');

    try {
      const rest = await readRest(page, BOUND);

      await expect(readShadowAnimations(page)).resolves.toEqual([
        'CSSAnimation',
      ]);
      expect(rest.runningAnimations).toEqual([]);
      expect(rest.took).toBeLessThan(BOUND);
    } finally {
      await page.context().close();
    }
  });

  it("should wait out its bound for a script's infinite animate(), and report it", async () => {
    const page = await openFixture(`<div class="script">script</div>
<script>
  document
    .querySelector('.script')
    .animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 1000,
      iterations: Infinity,
    });
</script>`);

    try {
      const bound = 600;
      const rest = await readRest(page, bound);

      expect(rest.runningAnimations).toEqual(['div.script: Animation']);
      expect(rest.took).toBeGreaterThanOrEqual(bound);
    } finally {
      await page.context().close();
    }
  });
});

describe('C26: rest with an animation on a scroll timeline (repo:RD-256)', () => {
  /** A page with a scroller whose child follows it, and `body` beside it. */
  async function openScroller(
    follow: 'script' | 'sheet',
    body = '',
  ): Promise<Page> {
    const page = await openPage(browser);
    await page.setContent(`<style>
  @keyframes follow { to { translate: 40px; } }
  .scroller { inline-size: 100px; overflow: auto; }
  .long { inline-size: 400px; }
  .sheet { animation: follow linear both; animation-timeline: scroll(inline); }
  .moved {
    transition: translate 800ms;
    @starting-style { translate: 40px; }
  }
</style>
<div class="scroller"><div class="long ${follow}">follows</div></div>
${body}
<script>
  const long = document.querySelector('.script');
  long?.animate([{ translate: '0px' }, { translate: '40px' }], {
    fill: 'both',
    timeline: new ScrollTimeline({ source: long.parentElement, axis: 'inline' }),
  });
</script>`);

    return page;
  }

  /** The animations that the page has, by their constructors, once checked. */
  async function readFollowing(page: Page) {
    try {
      const rest = await readRest(page, BOUND);
      const left = await page.evaluate(() =>
        document
          .getAnimations()
          .map(({ constructor, playState }) => [constructor.name, playState]),
      );

      return { ...rest, left };
    } finally {
      await page.context().close();
    }
  }

  for (const [follow, name] of [
    ['script', 'Animation'],
    ['sheet', 'CSSAnimation'],
  ] as const) {
    it(`should report rest before the bound while a ${follow}'s animation follows a scroll`, async () => {
      const { runningAnimations, took, left } = await readFollowing(
        await openScroller(follow),
      );

      expect(left).toEqual([[name, 'running']]);
      expect(runningAnimations).toEqual([]);
      expect(took).toBeLessThan(BOUND);
    });

    it(`should still wait for a transition beside a ${follow}'s`, async () => {
      const { runningAnimations, left } = await readFollowing(
        await openScroller(follow, '<div class="moved">moved</div>'),
      );

      expect(runningAnimations).toEqual([]);
      expect(left).toEqual([[name, 'running']]);
    });
  }
});

describe("CR4: the upgrade doesn't restart the animation", () => {
  type Kept = Readonly<{ before: number; kept: number }>;

  /**
   * Reads each sheet's infinite CSS animation that the hosts that `selector`
   * finds run, on a host, a pseudo-element of it or a node of its root,
   * defines the held elements, and counts the animations that after the
   * upgrade have an animation of the same name on the same part, still
   * running, whose current time hasn't gone back. A node's part is its place
   * in the root: the upgrade replaces the root's nodes with the template's,
   * and the declarative root's `<style>`s with adopted sheets.
   */
  async function readKept(path: string, selector: string): Promise<Kept> {
    const page = await openState(browser, `${server.url}${path}`, 'held', {
      width: 1280,
      height: 900,
    });

    try {
      return await page.evaluate(async (chosen) => {
        const hosts = [...document.querySelectorAll(chosen)];
        const placeOf = (host: Element, node: Element): string => {
          const steps: number[] = [];

          for (
            let current: Element | null = node;
            current && current !== host;
            current = current.parentElement
          ) {
            steps.unshift(
              [...(current.parentElement ?? current.parentNode!).children]
                .filter((sibling) => sibling.localName !== 'style')
                .indexOf(current),
            );
          }

          return `${node.getRootNode() === host.shadowRoot ? 'root ' : ''}${steps.join('.')}`;
        };
        const read = () =>
          hosts.flatMap((host, index) =>
            [
              ...host.getAnimations({ subtree: true }),
              ...(host.shadowRoot?.getAnimations() ?? []),
            ]
              .filter(
                (animation): animation is CSSAnimation =>
                  animation instanceof CSSAnimation &&
                  animation.effect?.getComputedTiming().iterations === Infinity,
              )
              .map((animation) => {
                const { target, pseudoElement } =
                  animation.effect as KeyframeEffect;

                return {
                  animation,
                  key: `${index} ${placeOf(host, target!)}${pseudoElement ?? ''} ${animation.animationName}`,
                };
              }),
          );
        const before = read().map(
          ({ animation, key }) => [key, Number(animation.currentTime)] as const,
        );
        const frame = () =>
          new Promise((resolve) => {
            requestAnimationFrame(resolve);
          });

        window.__release!('containers');

        while (hosts.some((host) => !host.matches(':defined'))) {
          // oxlint-disable-next-line no-await-in-loop -- each frame reads again
          await frame();
        }

        await frame();
        await frame();

        const after = read();

        return {
          before: before.length,
          kept: before.filter(([key, time]) =>
            after.some(
              ({ animation, key: afterKey }) =>
                afterKey === key &&
                animation.playState === 'running' &&
                Number(animation.currentTime) >= time,
            ),
          ).length,
        };
      }, selector);
    } finally {
      await page.context().close();
    }
  }

  for (const [path, selector] of [
    [
      'material-x/components/loading-indicator/',
      '.playground-instance mx-loading-indicator',
    ],
    [
      'material-x/components/progress-indicators/',
      '.playground-instance mx-circular-progress-indicator',
    ],
    [
      'material-x/components/progress-indicators/',
      '.playground-instance mx-linear-progress-indicator',
    ],
  ] as const) {
    it(`should keep ${selector}'s animations on /${path} across the upgrade`, async () => {
      const { before, kept } = await readKept(path, selector);

      expect(before).toBeGreaterThan(0);
      expect(kept).toBe(before);
    });
  }
});
