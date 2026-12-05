// Recheck of #525's feature proof at 11e4f90e3: the documentation's placement, wider-width and mirror snippets,
// applied as a page applies them. Copied into tests/navigation as zz-placement-probe.browser.test.ts, run in one
// engine, and removed. The snippets are read from navigation-rail.mdx, so the probe reads the page's own text.
import { afterEach, expect, it } from 'vitest';
import mdx from '../../src/navigation/navigation-rail.mdx?raw';
import { nextFrame } from '../browser.ts';
import { createRail, widthTransition } from './navigation.fixtures.ts';

function snippet(name: string): string {
  const match = new RegExp(`export const ${name} = \`([^\`]*)\`;`).exec(mdx);

  return match![1]!;
}

const style = document.createElement('style');

afterEach(() => {
  style.remove();
  document.querySelector('main')?.remove();
  for (const rail of document.querySelectorAll('mx-navigation-rail'))
    rail.remove();
  document.scrollingElement!.scrollTop = 0;
});

async function page(css: string, dir?: 'rtl') {
  style.textContent = css;
  document.head.append(style);
  const { rail } = await createRail({ menu: true, fab: true, dir });
  const main = document.createElement('main');
  main.style.blockSize = '3000px';
  document.body.append(main);
  await nextFrame();

  return { rail, main };
}

/** The gap between the rail's inline end and the content's inline start, on each frame of the transition. */
async function gaps(rail: HTMLElement, main: HTMLElement): Promise<number[]> {
  const gap = () =>
    Math.round(
      main.getBoundingClientRect().left - rail.getBoundingClientRect().right,
    );
  const result = [gap()];

  while (widthTransition(rail)) {
    // oxlint-disable-next-line no-await-in-loop
    await nextFrame();
    result.push(gap());
  }

  return result;
}

it('keeps the content beside the rail while it expands and collapses', async () => {
  const { rail, main } = await page(snippet('placementSnippet'));
  rail.toggleAttribute('expanded', true);
  const expanding = await gaps(rail, main);
  rail.toggleAttribute('expanded', false);
  const collapsing = await gaps(rail, main);

  expect({
    frames: expanding.length > 5 && collapsing.length > 5,
    gaps: [...new Set([...expanding, ...collapsing])],
  }).toEqual({ frames: true, gaps: [0] });
});

it("keeps the content beside the rail at widerSnippet's width", async () => {
  const { rail, main } = await page(
    `${snippet('placementSnippet')}\n${snippet('widerSnippet')}`,
  );
  rail.toggleAttribute('expanded', true);
  const expanding = await gaps(rail, main);

  expect([rail.getBoundingClientRect().width, [...new Set(expanding)]]).toEqual(
    [300, [0]],
  );
});

it('keeps the rail in view while the page scrolls', async () => {
  const { rail } = await page(snippet('placementSnippet'));
  document.scrollingElement!.scrollTop = 500;
  await nextFrame();
  const { top, height } = rail.getBoundingClientRect();

  expect([document.scrollingElement!.scrollTop, top, height]).toEqual([
    500,
    0,
    innerHeight,
  ]);
});

it("mirrors the expanded menu's icon right to left only", async () => {
  const states = [];

  for (const dir of [undefined, 'rtl'] as const) {
    // oxlint-disable-next-line no-await-in-loop
    const { rail } = await page(snippet('mirrorSnippet'), dir);
    const icon = rail.querySelector('[slot="menu"] mx-icon')!;
    const collapsed = getComputedStyle(icon).scale;
    rail.toggleAttribute('expanded', true);
    states.push([dir ?? 'ltr', collapsed, getComputedStyle(icon).scale]);
    rail.remove();
  }

  expect(states).toEqual([
    ['ltr', 'none', 'none'],
    ['rtl', 'none', '-1 1'],
  ]);
});
