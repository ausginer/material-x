/*
 * Reads the pages of build-card.ts in one engine, for the code card's plan
 * (#1391), and compares each form of the card with the card as it is, "light".
 *
 *   node .plan/code-card-element-1/probes/read-card.ts <chromium|firefox|webkit> <build-card's directory>
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import * as playwright from 'playwright';
import type { Page } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import { readArrivalAnimations } from '../../../packages/site/tests/support/snapshot.ts';

// A page whose scripts are held keeps its load event back, and Firefox and WebKit
// then don't settle the fonts that a screenshot waits for.
process.env['PW_TEST_SCREENSHOT_NO_FONTS_READY'] = '1';

const engine = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const out = resolve(process.argv[3]!);
const browser = await playwright[engine].launch(
  engine === 'chromium' ? { channel: 'chromium' } : {},
);
const CARD = { light: '.code-card' } as Readonly<Record<string, string>>;
const cardOf = (name: string) => CARD[name] ?? 'probe-card';

console.log(engine, browser.version());

/** A page whose scripts wait for `release`. */
async function openHeld(name: string, width = 1280, height = 900) {
  const gate = Promise.withResolvers<void>();
  const server = await serveSite(join(out, name), '/', {
    hold: (path) => (path.endsWith('.js') ? gate.promise : undefined),
  });
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript(() => {
    Object.assign(window, { copied: [] });
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          (window as unknown as { copied: string[] }).copied.push(text);
        },
      },
    });
  });
  await page.goto(server.url, { waitUntil: 'commit' });
  await page.locator('section').last().waitFor();

  return {
    page,
    async upgrade() {
      gate.resolve();
      await page.waitForFunction(() => {
        const open = (root: Document | ShadowRoot): boolean =>
          [...root.querySelectorAll('*')].every(
            (element) =>
              (!element.localName.includes('-') ||
                element.matches(':defined')) &&
              (!element.shadowRoot || open(element.shadowRoot)),
          );
        return open(document);
      });
      await page.waitForTimeout(500);
    },
    async close() {
      await page.close();
      await server.close();
    },
  };
}

/**
 * Three pictures of the page, drawn anew. An engine now and then draws an edge in another
 * way, so two states are alike when one picture of each is the same.
 */
const shoot = async (page: Page) => {
  // As `redraw` of the rows' support does: an engine can keep an edge that it
  // drew otherwise at the upgrade.
  for (const display of ['none', '']) {
    await page.evaluate((value) => {
      document.body.style.display = value;
    }, display);
    await page.waitForTimeout(100);
  }
  const shots: string[] = [];
  for (let shot = 0; shot < 3; shot += 1) {
    shots.push(
      (await page.screenshot({ animations: 'disabled' })).toString('base64'),
    );
  }
  return shots;
};
const alike = (one: readonly string[], two: readonly string[]) =>
  one.some((shot) => two.includes(shot));
const activePath = (page: Page) =>
  page.evaluate(() => {
    const path: string[] = [];
    let root: Document | ShadowRoot | null = document;
    while (root?.activeElement) {
      const element: Element = root.activeElement;
      path.push(
        element.localName + (element.matches(':focus-visible') ? '!' : ''),
      );
      root = element.shadowRoot;
    }
    return path.join(' > ');
  });

const reference: Record<string, unknown> = {};

// What an element's sheet can select.
{
  const page = await browser.newPage();
  await page.setContent(
    '<x-host><template shadowrootmode="open"><style>:host(:has(> b)) i { color: rgb(1, 2, 3) } ::slotted(x-part)::part(bar) { color: rgb(1, 2, 3) }</style><i>i</i><slot></slot></template><b>b</b><x-part><template shadowrootmode="open"><u part="bar">u</u></template></x-part></x-host>',
  );
  console.log(
    '  :host(:has(> child)), ::slotted(child)::part(bar) match:',
    await page.evaluate(() => {
      const host = document.querySelector('x-host')!;
      return [
        host.shadowRoot!.querySelector('i')!,
        host.querySelector('x-part')!.shadowRoot!.querySelector('u')!,
      ].map((element) => getComputedStyle(element).color === 'rgb(1, 2, 3)');
    }),
  );
  await page.close();
}

for (const name of ['light', 'after', 'before', 'together', 'first']) {
  console.log(`\n${name}`);
  const card = cardOf(name);

  for (const width of [360, 1280]) {
    const held = await openHeld(name, width, 2600);
    const before = await shoot(held.page);
    const names = await held.page.locator('main').ariaSnapshot();
    await held.upgrade();
    const after = await shoot(held.page);
    const namesAfter = await held.page.locator('main').ariaSnapshot();
    const same = (key: string, value: readonly string[]) =>
      alike((reference[key] ??= value) as readonly string[], value);
    console.log(
      `  ${width}px: the picture before the upgrade is the one after: ${alike(before, after)}; is light's, before and after: ${same(`before${width}`, before)}, ${same(`after${width}`, after)}; names and roles are light's, before and after: ${same(`names${width}`, [names])}, ${same(`namesAfter${width}`, [namesAfter])}`,
    );
    await held.close();
  }

  // The focus, which the keyboard gave before the upgrade.
  for (const [target, tabs] of [
    ['the selected tab', 1],
    ['the snippet', 2],
    ['the copy button', 3],
  ] as const) {
    const held = await openHeld(name);
    for (let press = 0; press < tabs; press += 1) {
      await held.page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
    }
    const before = await activePath(held.page);
    await held.upgrade();
    console.log(
      `  focus on ${target}: ${before} | after the upgrade: ${await activePath(held.page)}`,
    );
    await held.close();
  }

  // The tab bar that the visitor scrolled before the upgrade, in the second card.
  {
    const held = await openHeld(name, 320);
    const bar = held.page.locator('section').nth(1).locator('[part="bar"]');
    await bar.evaluate((element) => {
      element.scrollLeft = 60;
    });
    await held.page.waitForTimeout(100);
    const before = await bar.evaluate((element) => [
      element.scrollLeft,
      element.scrollWidth - element.clientWidth,
    ]);
    await held.upgrade();
    console.log(
      `  the tab bar at 320px, scrolled to ${before[0]} of ${before[1]}: after the upgrade at ${await bar.evaluate((element) => element.scrollLeft)}`,
    );
    await held.close();
  }

  // The tabs, the copied text and the browser's find, on the upgraded page.
  {
    const held = await openHeld(name);
    const { page } = held;
    const find = (text: string) =>
      page.evaluate((value) => {
        getSelection()?.removeAllRanges();
        return (window as unknown as { find(text: string): boolean }).find(
          value,
        );
      }, text);
    const words = {
      'a label': 'React',
      'the shown snippet': 'script type',
      'a hidden snippet': 'script setup',
      'the label Preview': 'Preview',
    };
    const found: string[] = [];
    for (const [what, text] of Object.entries(words)) {
      found.push(`${what} ${await find(text)}`);
    }
    console.log('  window.find, before the upgrade:', found.join(', '));
    await held.upgrade();
    found.length = 0;
    for (const [what, text] of Object.entries(words)) {
      found.push(`${what} ${await find(text)}`);
    }
    console.log('  window.find, after:             ', found.join(', '));
    const first = page.locator(card).first();
    await first.getByRole('tab', { name: 'Vue' }).click();
    await first.getByRole('button', { name: 'Copy code' }).click();
    const single = page.locator(card).nth(2);
    await single.getByRole('button', { name: 'Copy code' }).click();
    const copied = await page.evaluate(
      () => (window as unknown as { copied: string[] }).copied,
    );
    console.log(
      `  copied are light's: ${JSON.stringify(copied) === JSON.stringify((reference['copied'] ??= copied))}; ${JSON.stringify(copied[0]!.slice(0, 30))}; statuses: ${await first.getByRole('status').textContent()}, ${await single.getByRole('status').textContent()}; the shown panels: ${await first.locator('mx-tab-panel').evaluateAll((panels) => panels.map((panel) => getComputedStyle(panel).display))}`,
    );
    await held.close();
  }

  console.log(
    '  animations while the page arrives in parts:',
    JSON.stringify(await readArrivalAnimations(browser, join(out, name), '')),
  );

  if (engine === 'chromium') {
    const fragments = join(out, name, 'pagefind/fragment');
    const [file] = await readdir(fragments);
    const text = gunzipSync(await readFile(join(fragments, file!))).toString();
    const { content } = JSON.parse(text.slice(text.indexOf('{'))) as {
      content: string;
    };
    console.log(
      '  the index has, of the first two cards:',
      content.slice(0, content.indexOf('Card 2')),
    );
  }
}

await browser.close();
