// P1-c: the upgrade over a declarative root, in each engine. On the fixture,
// with the containers defined and the two link elements not, it reads each
// prerendered host, then defines the two elements and reads them again: in
// the same task as the definition, and after two frames.
//
// `node .plan/prerender-links-1/probes/p1-c-upgrade.ts`
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mounts, writeFixture } from './fixture.ts';
import { differingPixels, ENGINES, serve } from './support.ts';

type Reading = Readonly<{
  hosts: number;
  sameRoot: boolean[];
  delegatesFocus: boolean[];
  rootChildren: string[];
  boxes: string[];
}>;

const dir = await writeFixture(join(tmpdir(), 'p1-c-fixture'), 'inline');
const server = await serve(dir, mounts(dir));

function read(): Reading {
  const hosts = [
    ...document.querySelectorAll<HTMLElement>(
      'mx-link-button, mx-navigation-item',
    ),
  ];
  const scope = window as unknown as { roots?: Array<ShadowRoot | null> };
  scope.roots ??= hosts.map((host) => host.shadowRoot);
  const box = (element: Element | null | undefined): string => {
    const rect = element?.getBoundingClientRect();

    return rect
      ? [rect.x, rect.y, rect.width, rect.height]
          .map((n) => n.toFixed(2))
          .join(',')
      : 'none';
  };

  return {
    hosts: hosts.length,
    sameRoot: hosts.map((host, i) => host.shadowRoot === scope.roots![i]),
    delegatesFocus: hosts.map(
      (host) => host.shadowRoot?.delegatesFocus ?? false,
    ),
    rootChildren: hosts.map((host) =>
      [...(host.shadowRoot?.children ?? [])]
        .map((child) => child.localName)
        .join('+'),
    ),
    boxes: hosts.map(
      (host) =>
        `${box(host)} | ${box(host.shadowRoot?.querySelector('.host'))}`,
    ),
  };
}

const define = async (): Promise<unknown> =>
  await page.evaluate(async () => {
    await import('@ydinjs/material-x/button/link-button.js' as string);
    await import('@ydinjs/material-x/navigation/navigation-item.js' as string);
    // The same task as the definitions' evaluation.
    return (globalThis as unknown as { read: () => unknown }).read();
  });

let page: import('playwright').Page;

for (const [engine, type] of Object.entries(ENGINES)) {
  const browser = await type.launch();

  // The drawing: before and after, with nothing focused.
  page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
  await page.goto(server.url);
  await page.evaluate(
    async () =>
      await Promise.all([
        customElements.whenDefined('mx-navigation-rail'),
        customElements.whenDefined('mx-navigation-bar'),
      ]),
  );
  await page.evaluate(`window.read = ${read.toString()}`);
  const before = (await page.evaluate('read()')) as Reading;
  const imageBefore = await page.screenshot();
  // The control: the same page, unchanged, a frame later.
  await page.evaluate(async () => await new Promise(requestAnimationFrame));
  const imageControl = await page.screenshot();
  const sameTask = (await define()) as Reading;
  await page.evaluate(
    async () =>
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  const after = (await page.evaluate('read()')) as Reading;
  const imageAfter = await page.screenshot();
  await page.close();

  // The focus: Tab to the first link button, then define.
  page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
  await page.goto(server.url);
  await page.evaluate(`window.read = ${read.toString()}`);
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
  const focusOf = async (): Promise<string> =>
    await page.evaluate(() => {
      const active = document.activeElement;
      const inner = active?.shadowRoot?.activeElement;

      return `${active?.localName ?? 'none'}#${active?.getAttribute('href') ?? ''} > ${
        inner?.localName ?? 'none'
      }, focus-visible ${inner?.matches(':focus-visible') ?? false}`;
    });
  const focusBefore = await focusOf();
  await page.evaluate(() => {
    const scope = window as unknown as { events: string[] };
    scope.events = [];

    for (const type of ['focusin', 'focusout']) {
      document.addEventListener(type, (event) =>
        scope.events.push(`${type}:${(event.target as Element).localName}`),
      );
    }
  });
  await define();
  await page.evaluate(async () => await new Promise(requestAnimationFrame));
  const focusAfter = await focusOf();
  // PL-2: each upgraded root serializes as the root of an element that the
  // script created with the same attributes.
  const serializations = await page.evaluate(() =>
    [...document.querySelectorAll('mx-link-button, mx-navigation-item')].map(
      (host) => {
        const fresh = document.createElement(host.localName);

        for (const { name, value } of host.attributes) {
          fresh.setAttribute(name, value);
        }

        host.parentElement!.append(fresh);
        const isSame =
          fresh.shadowRoot!.innerHTML === host.shadowRoot!.innerHTML;
        fresh.remove();

        return isSame;
      },
    ),
  );
  const events = await page.evaluate(
    () => (window as unknown as { events: string[] }).events,
  );
  // PL-1: before the definition, Enter follows the focused link, and a click
  // follows a navigation item's.
  page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
  await page.goto(server.url);
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
  await page.keyboard.press('Enter');
  const afterEnter = await page.evaluate(() => location.hash);
  await page.locator('mx-navigation-item[href="#c1"]').click();
  const afterClick = await page.evaluate(() => location.hash);
  await browser.close();

  const changed = (a: readonly string[], b: readonly string[]): number[] =>
    a.flatMap((value, i) => (value === b[i] ? [] : [i]));

  console.log(`## ${engine}`);
  console.log(`hosts: ${before.hosts}`);
  console.log(
    `before: delegatesFocus ${before.delegatesFocus.every(Boolean)}, root children ${[...new Set(before.rootChildren)].join(' / ')}`,
  );
  console.log(
    `after: same root ${after.sameRoot.every(Boolean)}, delegatesFocus ${after.delegatesFocus.every(Boolean)}, root children ${[...new Set(after.rootChildren)].join(' / ')}`,
  );
  console.log(
    `boxes that differ, same task: ${JSON.stringify(changed(before.boxes, sameTask.boxes))}`,
  );
  console.log(
    `boxes that differ, two frames: ${JSON.stringify(changed(before.boxes, after.boxes))}`,
  );
  for (const i of changed(before.boxes, after.boxes)) {
    console.log(`  #${i}: ${before.boxes[i]}  ->  ${after.boxes[i]}`);
  }
  console.log(
    `pixels that differ: ${differingPixels(imageBefore, imageAfter)}`,
  );
  console.log(
    `pixels that differ before the definition, a frame apart (the control): ${differingPixels(imageBefore, imageControl)}`,
  );
  console.log(
    `pixels that differ, control to after: ${differingPixels(imageControl, imageAfter)}`,
  );
  console.log(`focus: before ${focusBefore}; after ${focusAfter}`);
  console.log(
    `focus events during the upgrade: ${events.join(', ') || 'none'}`,
  );
  console.log(
    `before the definition: Enter on the focused link goes to ${afterEnter}; a click on the second collapsed-rail item goes to ${afterClick}`,
  );
  console.log(
    `roots that serialize as a script-created element's: ${serializations.filter(Boolean).length} of ${serializations.length}`,
  );
}

await server.close();
