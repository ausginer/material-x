/*
 * What the published site does when the colour popover and the search open and
 * close, and what a candidate for the popover's motion does there. Run from the
 * repository's root, after `aube install`:
 *
 *     node .plan/site-motion-1/probes/motion.ts
 *
 * The candidate's times are ten times the real ones, so a screenshot lands
 * inside the exit.
 */
import { chromium, firefox, webkit, type Page } from 'playwright';
import motion from '../../../packages/tproc/src/default/motion-effects.ts';

const SITE = 'https://ausginer.github.io/material-x/components/';
const SLOW = 10;

const time = (key: 'fast-spatial' | 'fast-effects') =>
  `${parseFloat(motion[`expressive.${key}.duration`]) * SLOW}ms`;
const spatial = `${time('fast-spatial')} ${motion['expressive.fast-spatial']}`;
const effects = `${time('fast-effects')} ${motion['expressive.fast-effects']}`;

const CANDIDATE = `
#picker {
  opacity: 0; scale: 1 0.8; transform-origin: top;
  transition: opacity ${effects}, scale ${spatial},
    display ${time('fast-spatial')} allow-discrete,
    overlay ${time('fast-spatial')} allow-discrete;
}
#picker:popover-open { opacity: 1; scale: 1; }
@starting-style { #picker:popover-open { opacity: 0; scale: 1 0.8; } }
`;

/** The animations that run on the popover, or on the search view's dialog. */
const running = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter(({ effect }) => {
        const target = (effect as KeyframeEffect).target;
        return target?.id === 'picker' || target?.localName === 'dialog';
      })
      .map((a) => (a as CSSTransition).transitionProperty ?? 'keyframes'),
  );

const readPicker = (page: Page) =>
  page.evaluate(() => {
    const picker = document.querySelector<HTMLElement>('#picker')!;
    const { display, opacity, scale } = getComputedStyle(picker);
    return {
      open: picker.matches(':popover-open'),
      display,
      opacity: Number(opacity).toFixed(2),
      scale,
      focus: document.activeElement?.localName,
      expanded: document
        .querySelector('.palette')!
        .getAttribute('aria-expanded'),
    };
  });

for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch();
  console.log(`\n## ${engine.name()} ${browser.version()}`);

  for (const candidate of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
    });
    await page.goto(SITE);
    await page.waitForFunction(() =>
      ['mx-icon-button', 'mx-search-view'].every((n) => customElements.get(n)),
    );
    await page.waitForLoadState('networkidle');

    if (candidate) {
      await page.addStyleTag({ content: CANDIDATE });
    }

    const log = async (step: string) =>
      console.log(
        `${candidate ? 'candidate' : 'published'} | ${step} |`,
        JSON.stringify(await readPicker(page)),
        JSON.stringify(await running(page)),
      );
    const clip = { x: 700, y: 72, width: 560, height: 200 };
    const palette = page.locator('mx-icon-button.palette');
    const closed = await page.screenshot({ clip, animations: 'allow' });

    await palette.click();
    await page.waitForFunction(() =>
      document.querySelector('#picker')!.matches(':popover-open'),
    );
    await log('opened');
    await page.waitForTimeout(candidate ? 4500 : 500);
    await log('open, at rest');
    await page.keyboard.press('Escape');
    await log('closed by Escape');
    await page.waitForTimeout(300);
    const leaving = await page.screenshot({ clip, animations: 'allow' });
    await log('300 ms later');
    console.log('  the popover is still drawn:', !closed.equals(leaving));

    if (candidate) {
      await palette.click();
      await page.waitForTimeout(100);
      await log('opened again inside the exit');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(4500);
      await log('after the exit');
    } else {
      for (const step of ['opened', 'closed']) {
        await (step === 'opened'
          ? page.locator('mx-search-bar.search').click()
          : page.keyboard.press('Escape'));
        await page.waitForTimeout(20);
        console.log(
          `published | search ${step} | open:`,
          await page
            .locator('mx-search-view[layout] dialog')
            .last()
            .evaluate((dialog: HTMLDialogElement) => dialog.open),
          JSON.stringify(await running(page)),
        );
      }

      // One button that holds both icons, where CSS displays one.
      await page.evaluate(async () => {
        const next = document.createElement('mx-icon-button');
        next.setAttribute('color', 'standard');
        next.innerHTML =
          '<mx-icon>dark_mode</mx-icon><mx-icon style="display:none">palette</mx-icon>';
        document.querySelector('.palette')!.after(next);
        next.slot = 'trail';
        await new Promise((done) => setTimeout(done, 300));
      });
      const sizes: string[] = [];
      for (const button of [
        '.palette',
        '.scheme',
        '.palette + mx-icon-button',
      ]) {
        const box = await page.locator(`${button} button`).boundingBox();
        sizes.push(`${box?.width}x${box?.height}`);
      }
      console.log('palette, switch, button with two icons:', sizes.join(', '));
    }

    await page.close();
  }

  await browser.close();
}
