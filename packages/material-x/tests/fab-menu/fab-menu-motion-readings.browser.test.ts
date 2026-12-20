/**
 * PROTOTYPE reading A7 of the FAB menu's P1: the motion candidate, sampled at
 * each animation frame, in the engine that runs it. It prints the frames, and
 * screenshots of the open FAB menu.
 */
import { describe, expect, it, onTestFinished } from 'vitest';
import { commands, page, server } from 'vitest/browser';
import '../../src/fab-menu/fab-menu.ts';
import '../../src/icon/icon.ts';
import { nextFrame, setReducedMotion } from '../browser.ts';

type Frame = Readonly<{
  t: number;
  close: string;
  glyph: string;
  items: string;
}>;

const round = (value: number): number => Math.round(value * 10) / 10;

async function sample(
  size: string | null,
  extended: string | null,
  shots: boolean,
): Promise<readonly Frame[]> {
  const wrap = document.createElement('div');
  wrap.innerHTML = `<mx-fab-menu aria-label="Actions" style="position: fixed; right: 16px; bottom: 16px"${size ? ` size="${size}"` : ''}${extended ? ` extended="${extended}"` : ''}>
    <mx-icon slot="icon">add</mx-icon><span slot="label">Create</span>
    <mx-fab-menu-item><mx-icon slot="icon">edit</mx-icon>Edit</mx-fab-menu-item>
    <mx-fab-menu-item><mx-icon slot="icon">share</mx-icon>Share</mx-fab-menu-item>
    <mx-fab-menu-item><mx-icon slot="icon">archive</mx-icon>Archive</mx-fab-menu-item>
  </mx-fab-menu>`;
  document.body.append(wrap);
  onTestFinished(() => {
    wrap.remove();
  });
  const menu = wrap.querySelector('mx-fab-menu')!;
  const root = menu.shadowRoot!;
  const close = root.querySelector<HTMLElement>('.close')!;
  const glyph = root.querySelector<SVGElement>('.glyph')!;
  const items = [...menu.querySelectorAll('mx-fab-menu-item')].map((item) =>
    item.shadowRoot!.querySelector('button')!,
  );
  await nextFrame();
  await nextFrame();

  const frames: Frame[] = [];
  const start = performance.now();
  root.querySelector<HTMLElement>('.fab')!.click();

  for (let t = 0; t < 700; t = performance.now() - start) {
    const c = close.getBoundingClientRect();
    const cs = getComputedStyle(close);
    const gs = getComputedStyle(glyph);
    frames.push({
      t: Math.round(t),
      close: `${round(c.width)}x${round(c.height)} r=${cs.borderTopLeftRadius} ${cs.backgroundColor}`,
      glyph: `rot=${gs.rotate} op=${round(Number(gs.opacity))}`,
      items: items
        .map((item) => {
          const s = getComputedStyle(item);
          return `${round(Number(s.opacity))}/${s.scale}/${s.translate}`;
        })
        .join(' | '),
    });
    if (shots && [1, 6, 12, 30].includes(frames.length)) {
      // oxlint-disable-next-line no-await-in-loop -- a screenshot at this frame
      await page.screenshot({
        path: `__screenshots__/a7-${server.browser}-${size ?? 'regular'}-${extended ?? 'none'}-f${frames.length}.png`,
      });
    }
    // oxlint-disable-next-line no-await-in-loop -- one sample per frame
    await nextFrame();
  }

  return frames;
}

describe('A7, the motion', () => {
  for (const [size, extended] of [
    [null, null],
    ['medium', null],
    ['large', null],
    [null, 'open'],
  ] as const) {
    it(`should transform the FAB into the close button, ${size ?? 'regular'}${extended ? ', extended' : ''}`, async () => {
      const frames = await sample(
        size,
        extended,
        size === null && extended === null,
      );
      await commands.writeFile(
        `__screenshots__/a7-${server.browser}-${size ?? 'regular'}-${extended ?? 'none'}.txt`,
        frames
          .map(
            (f) =>
              `${f.t}ms close ${f.close} glyph ${f.glyph} items ${f.items}`,
          )
          .join('\n'),
      );
      expect(frames.length).toBeGreaterThan(5);
    });
  }

  it(
    'should move at once under reduced motion',
    { tags: ['playwright'] },
    async () => {
      await setReducedMotion(true);
      onTestFinished(async () => {
        await setReducedMotion(false);
      });
      const frames = await sample('large', null, false);
      await commands.writeFile(
        `__screenshots__/a7-${server.browser}-reduced.txt`,
        frames
          .map(
            (f) =>
              `${f.t}ms close ${f.close} glyph ${f.glyph} items ${f.items}`,
          )
          .join('\n'),
      );
      expect(frames.length).toBeGreaterThan(5);
    },
  );
});
