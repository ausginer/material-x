/*
 * Holds every definition of build-card.ts's pages, as the snapshot's rows do,
 * releases them in the two orders of `defineAndRead`, and reads the boxes that
 * change, and which hosts the rows' `readBoxes` reads.
 *
 *   node .plan/code-card-element-1/probes/upgrade-boxes.ts <build-card's directory>
 */
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import {
  defineAndRead,
  openState,
} from '../../../packages/site/tests/support/snapshot.ts';

const out = resolve(process.argv[2]!);
const browser = await chromium.launch({ channel: 'chromium' });

for (const name of ['light', 'first']) {
  const server = await serveSite(join(out, name));
  for (const order of ['containers', 'items'] as const) {
    for (const width of [360, 1280]) {
      const page = await openState(browser, server.url, 'held', {
        width,
        height: 900,
      });
      const { animations, before, microtasks, frame, names } =
        await defineAndRead(page, order);
      const moved = (after: typeof before) =>
        [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(
          (key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]),
        );
      console.log(
        name,
        order,
        `${width}px`,
        'defined:',
        names.join(' '),
        '| animations',
        animations.length,
        '| moved after the microtasks',
        JSON.stringify(moved(microtasks)),
        'and in the first frame',
        JSON.stringify(moved(frame)),
      );
      if (order === 'containers' && width === 360) {
        console.log(
          '  hosts read:',
          [
            ...new Set(Object.keys(before).map((key) => key.split(' ')[0])),
          ].join(' '),
        );
      }
      await page.context().close();
    }
  }
  await server.close();
}

await browser.close();
