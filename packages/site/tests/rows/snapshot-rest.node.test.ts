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
    'components/',
    'components/loading-indicator/',
    'components/progress-indicators/',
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

describe("CR4: the upgrade doesn't restart the animation", () => {
  type Kept = Readonly<{ before: number; kept: number }>;

  /**
   * Reads each sheet's infinite CSS animation of the hosts that `selector`
   * finds, defines the held elements, and counts the animations that are the
   * same after the upgrade, still running, with a current time that hasn't
   * gone back.
   */
  async function readKept(path: string, selector: string): Promise<Kept> {
    const page = await openState(browser, `${server.url}${path}`, 'held', {
      width: 1280,
      height: 900,
    });

    try {
      return await page.evaluate(async (chosen) => {
        const hosts = [...document.querySelectorAll(chosen)];
        const read = () =>
          hosts.flatMap((host) =>
            [
              ...host.getAnimations({ subtree: true }),
              ...(host.shadowRoot?.getAnimations() ?? []),
            ].filter(
              (animation) =>
                animation instanceof CSSAnimation &&
                animation.effect?.getComputedTiming().iterations === Infinity,
            ),
          );
        const before = read().map(
          (animation) => [animation, Number(animation.currentTime)] as const,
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
          kept: before.filter(
            ([animation, time]) =>
              after.includes(animation) &&
              animation.playState === 'running' &&
              Number(animation.currentTime) >= time,
          ).length,
        };
      }, selector);
    } finally {
      await page.context().close();
    }
  }

  for (const [path, selector] of [
    [
      'components/loading-indicator/',
      '.playground-instance mx-loading-indicator',
    ],
    [
      'components/progress-indicators/',
      '.playground-instance mx-circular-progress-indicator',
    ],
    [
      'components/progress-indicators/',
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
