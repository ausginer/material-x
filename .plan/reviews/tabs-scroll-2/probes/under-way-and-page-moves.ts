// Reviewer's probes: node .plan/reviews/tabs-scroll-2/probes/under-way-and-page-moves.ts <builds dir> <engine> <part>
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { serveSite } from '../../../../packages/site/tests/support/serve.ts';
import {
  openState,
  FIXTURE_BASE,
} from '../../../../packages/site/tests/support/snapshot.ts';
const pw = createRequire(
  new URL('../../../../packages/site/package.json', import.meta.url),
)('playwright');
const [, , builds, engine, part] = process.argv;
const browser = await pw[engine].launch(
  engine === 'chromium' ? { channel: 'chromium' } : {},
);
console.log('##', part, engine, browser.version());
const variants =
  part === 'page'
    ? ['M1', 'M0']
    : part === 'icon'
      ? ['M0']
      : ['M1', 'M0', 'M4'];
for (const v of variants) {
  const server = await serveSite(resolve(builds, v, 'pass'), FIXTURE_BASE);
  const open = () =>
    openState(browser, server.url + 'scroll/', 'held', {
      width: 1280,
      height: 900,
    });
  const name = { M0: 'the unit', M1: 'without the read', M4: 'always writes' }[
    v
  ];

  if (part === 'page') {
    // The page moves the bar in the task that defines the tab, after the visitor scrolled it.
    for (const sized of [false, true])
      for (const act of ['none', 'focus', 'scrollIntoView', 'scrollTo'])
        for (const when of [
          'the container 30 frames later',
          'the container in the task, after the page moves the bar',
          'the container in the task, before the page moves the bar',
        ]) {
          const page = await open();
          const host = page.locator('mx-link-tabs');
          if (sized)
            await host.evaluate((el) => {
              const d = document.createElement('div');
              d.style.containerType = 'inline-size';
              el.replaceWith(d);
              d.append(el);
            });
          await host.hover();
          await page.mouse.wheel(60, 0);
          await page.waitForTimeout(700);
          const r = await page.evaluate(
            async ([act, when]) => {
              const el = document.querySelector('mx-link-tabs')!;
              const bar = () => el.shadowRoot!.querySelector('.bar')!;
              const last = el.lastElementChild as HTMLElement;
              const frames = async (n: number) => {
                for (let i = 0; i < n; i++)
                  await new Promise(requestAnimationFrame);
              };
              const before = bar().scrollLeft;
              const w = window as any;
              const move = () => {
                if (act === 'focus') last.focus();
                if (act === 'scrollIntoView')
                  last.scrollIntoView({
                    block: 'nearest',
                    inline: 'nearest',
                    behavior: 'instant',
                  });
                if (act === 'scrollTo')
                  bar().scrollTo({ left: 200, behavior: 'instant' });
                return bar().scrollLeft;
              };
              w.__defineHeld('mx-link-tab');
              let moved: number;
              if (when.includes('before')) {
                w.__defineHeld('mx-link-tabs');
                moved = move();
              } else {
                moved = move();
                if (when.includes('after')) w.__defineHeld('mx-link-tabs');
              }
              await frames(30);
              const between = bar().scrollLeft;
              if (when.includes('30')) {
                w.__defineHeld('mx-link-tabs');
                await frames(30);
              }
              const b = bar().getBoundingClientRect();
              const t = last.getBoundingClientRect();
              return [
                before,
                moved,
                between,
                bar().scrollLeft,
                Math.max(0, Math.round(t.right - b.right)),
                document.activeElement === last,
              ].join(' | ');
            },
            [act, when],
          );
          console.log(
            [
              name,
              sized ? 'size container' : 'no size container',
              act,
              when,
              r,
            ].join(' ; '),
          );
          await page.context().close();
        }
  }

  if (part === 'smooth') {
    // A scroll that is under way in the three engines: the page's smooth scroll, and Chromium's gesture.
    for (const sized of [false, true])
      for (const how of [
        'smooth',
        ...(engine === 'chromium' ? ['gesture'] : []),
      ])
        for (const define of [false, true])
          for (let run = 0; run < 2; run++) {
            const page = await open();
            const host = page.locator('mx-link-tabs');
            if (sized)
              await host.evaluate((el) => {
                const d = document.createElement('div');
                d.style.containerType = 'inline-size';
                el.replaceWith(d);
                d.append(el);
              });
            const box = await host.boundingBox();
            const reading = host.evaluate(
              async (el, [how, define]) => {
                const bar = el.shadowRoot!.querySelector('.bar')!;
                const frame = () => new Promise(requestAnimationFrame);
                if (how === 'smooth')
                  bar.scrollTo({ left: 220, behavior: 'smooth' });
                const end = performance.now() + 4000;
                while (bar.scrollLeft === 0 && performance.now() < end)
                  await frame();
                if (bar.scrollLeft === 0) return 'never moved';
                await frame();
                const from = bar.scrollLeft;
                if (define) (window as any).__defineHeld('mx-link-tab');
                let to = from;
                for (let still = 0; still < 30; still++) {
                  await frame();
                  if (bar.scrollLeft !== to) {
                    still = 0;
                    to = bar.scrollLeft;
                  }
                }
                return Math.round(from) + ' -> ' + Math.round(to);
              },
              [how, define] as const,
            );
            if (how === 'gesture') {
              const cdp = await page.context().newCDPSession(page);
              void cdp
                .send('Input.synthesizeScrollGesture', {
                  x: box.x + 200,
                  y: box.y + 20,
                  xDistance: -160,
                  speed: 300,
                  gestureSourceType: 'mouse',
                  preventFling: true,
                })
                .catch((e) => console.log('gesture', e.message));
            }
            console.log(
              [
                name,
                sized ? 'size container' : 'no size container',
                how,
                define ? 'tab defined' : 'nothing defined',
                await reading,
              ].join(' ; '),
            );
            await page.context().close();
          }
  }

  if (part === 'icon') {
    // An icon in each tab upgrades after the tab and before the container.
    for (const sized of [false, true])
      for (const variant of ['primary', 'secondary'])
        for (const trigger of [false, true]) {
          const page = await open();
          const r = await page.evaluate(
            async ([sized, variant, trigger]) => {
              const el = document.querySelector('mx-link-tabs')!;
              if (sized) {
                const d = document.createElement('div');
                d.style.containerType = 'inline-size';
                el.replaceWith(d);
                d.append(el);
              }
              const icon = document.querySelector(
                'mx-navigation-item mx-icon',
              )!;
              for (const item of el.children) {
                const h = document.createElement('div');
                h.setHTMLUnsafe(
                  '<mx-icon><template shadowrootmode="open">' +
                    icon.shadowRoot!.innerHTML +
                    '</template>star</mx-icon>',
                );
                item.prepend(h.firstElementChild!);
              }
              el.setAttribute('variant', variant);
              const bar = () => el.shadowRoot!.querySelector('.bar')!;
              const frames = async (n: number) => {
                for (let i = 0; i < n; i++)
                  await new Promise(requestAnimationFrame);
              };
              bar().scrollLeft = 9999;
              await frames(5);
              const w = window as any;
              const read = () =>
                bar().scrollLeft +
                ' of ' +
                (bar().scrollWidth - bar().clientWidth);
              const out = ['before ' + read()];
              for (const n of ['mx-link-tab', 'mx-icon', 'mx-link-tabs']) {
                w.__defineHeld(n);
                if (n === 'mx-icon' && trigger)
                  document
                    .createElement('i')
                    .addEventListener('pointerdown', () => {});
                await frames(30);
                out.push(n + ' ' + read());
              }
              return out.join(', ');
            },
            [sized, variant, trigger] as const,
          );
          console.log(
            [
              name,
              sized ? 'size container' : 'no size container',
              variant,
              trigger ? 'a pointer listener with the icon' : 'no listener',
              r,
            ].join(' ; '),
          );
          await page.context().close();
        }
  }
  await server.close();
}
await browser.close();
