// Does a check for the focus keep a tab that the page focuses in view, and keep the visitor's place otherwise?
// node .plan/tabs-scroll-2/probes/page-focus.ts <packages/site/tests/fixture/dist> <scratch directory> <engine>
// It edits copies of the built script of the page `scroll/`, so the build has to be the one of this branch.
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import {
  FIXTURE_BASE,
  openState,
} from '../../../packages/site/tests/support/snapshot.ts';

const pw = createRequire(
  new URL('../../../packages/site/package.json', import.meta.url),
)('playwright');
const [, , builds, scratch, engine] = process.argv;

const IS_FOCUSED = 'matches(`:focus-within`)';
const VARIANTS: Record<string, Array<[from: string, to: string]>> = {
  'as on main': [['return fe(e),j(', 'return j(']],
  '#1410 at c82741907': [],
  // The items do nothing for a bar that holds the focus at the end of the task.
  'with the check': [
    ['i!==0&&n.scrollLeft', `i!==0&&!r.${IS_FOCUSED}&&n.scrollLeft`],
    ['R.get(e)??', `(e.${IS_FOCUSED}?void 0:R.get(e))??`],
  ],
};

const browser = await pw[engine!].launch(
  engine === 'chromium' ? { channel: 'chromium' } : {},
);
console.log('##', engine, browser.version());
console.log(
  'variant ; container ; focus ; definition of mx-link-tabs ; bar before | after the task | 30 frames later | at the end ; px of the focused tab out of view ; focused',
);

for (const [index, [variant, edits]] of Object.entries(VARIANTS).entries()) {
  const root = join(resolve(scratch!), engine!, String(index));
  cpSync(join(builds!, 'pass'), root, { recursive: true });
  const assets = join(root, '_astro');
  const script = join(
    assets,
    readdirSync(assets).find((name) => name.startsWith('scroll.astro'))!,
  );
  let source = readFileSync(script, 'utf8');

  for (const [from, to] of edits) {
    if (source.split(from).length !== 2) {
      throw new Error(`not one place: ${from}`);
    }

    source = source.replace(from, () => to);
  }

  writeFileSync(script, source);
  const server = await serveSite(root, FIXTURE_BASE);

  for (const isSized of [false, true]) {
    for (const focus of [
      'none',
      'the visitor, on the first tab, before the scroll',
      'the page, on the last tab',
      'the page, on the first tab',
    ]) {
      for (const when of ['30 frames later', 'in the task']) {
        const page = await openState(browser, `${server.url}scroll/`, 'held', {
          width: 1280,
          height: 900,
        });
        const host = page.locator('mx-link-tabs');

        await host.evaluate(
          (element, [sized, by]) => {
            if (sized) {
              const box = document.createElement('div');
              box.style.containerType = 'inline-size';
              element.replaceWith(box);
              box.append(element);
            }

            if (by.startsWith('the visitor')) {
              element
                .firstElementChild!.shadowRoot!.querySelector<HTMLElement>(
                  '.host',
                )!
                .focus({ preventScroll: true });
            }
          },
          [isSized, focus] as const,
        );
        await host.hover();
        await page.mouse.wheel(60, 0);
        await page.waitForTimeout(700);

        const reading = await host.evaluate(
          async (element, [by, definition]) => {
            const define = (name: string) => {
              (window as any).__defineHeld(name);
            };
            const bar = () => element.shadowRoot!.querySelector('.bar')!;
            const frames = async () => {
              for (let turn = 0; turn < 30; turn += 1) {
                await new Promise(requestAnimationFrame);
              }
            };
            const tab = (
              by.includes('last')
                ? element.lastElementChild
                : element.firstElementChild
            ) as HTMLElement;
            const positions = [bar().scrollLeft];

            define('mx-link-tab');

            if (by.startsWith('the page')) {
              tab.focus();
            }

            if (definition === 'in the task') {
              define('mx-link-tabs');
            }

            await Promise.resolve();
            positions.push(bar().scrollLeft);
            await frames();
            positions.push(bar().scrollLeft);

            if (definition !== 'in the task') {
              define('mx-link-tabs');
              await frames();
            }

            positions.push(bar().scrollLeft);
            const view = bar().getBoundingClientRect();
            const box = tab
              .shadowRoot!.querySelector('.host')!
              .getBoundingClientRect();

            return [
              positions.join(' | '),
              by === 'none'
                ? '-'
                : Math.max(
                    0,
                    Math.round(view.left - box.left),
                    Math.round(box.right - view.right),
                  ),
              document.activeElement === tab,
            ].join(' ; ');
          },
          [focus, when] as const,
        );
        console.log(
          [
            variant,
            isSized ? 'size container' : 'no size container',
            focus,
            when,
            reading,
          ].join(' ; '),
        );
        await page.context().close();
      }
    }
  }

  await server.close();
}

await browser.close();
