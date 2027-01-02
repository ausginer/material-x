// When the row of the zoom reads the field, and where the number is drawn then. Put it in packages/material-x/tests/scroll-field/.
// Each run writes one line to zz-out.txt in the package. GAPS are the most milliseconds for which the page is busy in each frame.
import { afterAll, it, vi } from 'vitest';
import { commands } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  createBox,
  createField,
  getScroller,
  readMiddle,
  recordEvents,
  ROW,
  whenFree,
  whenRested,
} from './scroll-field.fixtures.ts';

const wait = async (ms: number) =>
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
const GAPS = [0, 30, 60, 90];
const RUNS = 55;
const lines: string[] = [];
afterAll(async () => {
  await commands.writeFile('zz-out.txt', lines.join('\n') + '\n');
});

it.each(
  GAPS.flatMap((gap) =>
    Array.from({ length: RUNS }, (_, run) => ({ gap, run })),
  ),
)('gap $gap run $run', { timeout: 30_000 }, async ({ gap, run }) => {
  const box = createBox('zoom: 1; transition: zoom 400ms;');
  const field = await createField({ value: '5000', max: '10000' }, box);
  const scroller = getScroller(field);
  const log = recordEvents(field);
  await whenFree();
  const glide = async (frames: number) => {
    for (let i = 0; i < frames; i += 1) {
      scroller.scrollBy({ top: 13, behavior: 'instant' });
      await nextFrame();
    }
  };
  // Late frames: the page is busy for up to gap ms in each.
  let isOver = false;
  const busy = () => {
    const end = performance.now() + Math.random() * gap;
    while (performance.now() < end);
    if (!isOver) requestAnimationFrame(busy);
  };
  if (gap) requestAnimationFrame(busy);
  await glide(4);
  await wait(0);
  const from = performance.now();
  const trace: string[] = [];
  const at = () => Math.round(performance.now() - from);
  // The place in the field's own count, in its pixels from the nearest row.
  const place = () => {
    const height = scroller.children[0]!.clientHeight || ROW;
    const top = scroller.scrollTop;
    return `${(top - 5000 * ROW).toFixed(2)}/z${Number(getComputedStyle(box).zoom).toFixed(3)}/h${height}`;
  };
  const exactOf = () => {
    const b = scroller.getBoundingClientRect();
    return [...scroller.children]
      .map((c) => c.getBoundingClientRect())
      .map((r) => r.top + r.height / 2 - b.top - b.height / 2)
      .reduce((x, y) => (Math.abs(y) < Math.abs(x) ? y : x));
  };
  const scrollTo = scroller.scrollTo.bind(scroller);
  vi.spyOn(scroller, 'scrollTo').mockImplementation((...args) => {
    trace.push(`${at()} GOES ${JSON.stringify(args[0])} from ${place()}`);
    scrollTo(...args);
  });
  box.addEventListener('transitionend', () =>
    trace.push(`${at()} ZOOMEND ${place()}`),
  );
  field.addEventListener('change', () =>
    trace.push(
      `${at()} CHANGE ${field.value} ${place()} off ${readMiddle(field).offset}`,
    ),
  );
  scroller.addEventListener('scroll', () => {
    trace.push(`${at()} s ${place()} off ${exactOf().toFixed(2)}`);
  });
  box.style.zoom = '1.5';
  await glide(8);
  trace.push(`${at()} glide over ${place()}`);
  await whenRested(field);
  isOver = true;
  const exact = exactOf();
  trace.push(
    `cell ${scroller.children[0]!.getBoundingClientRect().height} dpr ${devicePixelRatio}`,
  );
  trace.push(`${at()} read ${place()}`);
  const offset = readMiddle(field).offset;
  const ok =
    Math.abs(offset) <= 1 &&
    log.filter((e) => e.startsWith('change')).length === 1;
  lines.push(
    `${navigator.userAgent.includes('Firefox') ? 'firefox' : navigator.userAgent.includes('Chrome') ? 'chromium' : 'webkit'} ZZ gap ${gap} run ${run} ${ok ? 'ok' : 'WRONG'} value ${field.value} offset ${offset} exact ${exact.toFixed(3)} | ${trace.join(' | ')}`,
  );
});
