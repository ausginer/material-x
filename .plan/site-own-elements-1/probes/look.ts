/*
 * Compares the picker's look in two builds of the site: Home's bar, and the
 * open popover on Home and on a page of each project, in both schemes, at rest
 * and after an arrow key. Chromium sometimes draws the edges of a text's glyphs
 * otherwise, in either build, so each picture is taken three times, and the form
 * that a build draws most is compared, byte for byte. It prints that form's hash
 * in each build, and the other forms with their counts. With a directory it
 * writes the first build's pictures.
 *
 * Both builds need the project pages, SITE_PROJECT_PAGE of the `projects` recipe.
 *
 * node .plan/site-own-elements-1/probes/look.ts <engine> <before> <after> [directory]
 */
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, firefox, webkit, type Browser, type Page } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

const [engine = 'chromium', before, after, directory] = process.argv.slice(2);
const launch = {
  chromium: () => chromium.launch({ channel: 'chromium' }),
  firefox: () => firefox.launch(),
  webkit: () => webkit.launch(),
}[engine]!;

const PAGES = [
  ['home', 'material-x/'],
  ['material-x', 'projects/material-x/'],
  ['box-quad', 'projects/box-quad/'],
  ['drag', 'projects/drag/'],
  ['core', 'projects/core/'],
] as const;

/** Waits until nothing in the part moves, its elements' shadow roots included. */
async function rest(page: Page, selector: string): Promise<void> {
  await page.evaluate(async (part) => {
    const root = document.querySelector(part)!;
    const read = () => [
      ...root.getAnimations({ subtree: true }),
      ...[...root.querySelectorAll('*')].flatMap(
        (element) => element.shadowRoot?.getAnimations() ?? [],
      ),
    ];
    // A change of style starts its transitions by the second frame.
    for (
      let still = 0;
      still < 3;
      still = read().length === 0 ? still + 1 : 0
    ) {
      await new Promise(requestAnimationFrame);
    }
  }, selector);
}

async function takePictures(
  browser: Browser,
  dist: string,
): Promise<Map<string, Buffer>> {
  const server = await serveSite(dist);
  const pictures = new Map<string, Buffer>();

  for (const [name, path] of PAGES) {
    for (const colorScheme of ['light', 'dark'] as const) {
      const page = await browser.newPage({
        viewport: { width: 1280, height: 900 },
        colorScheme,
      });
      await page.route('**/*', (route) =>
        new URL(route.request().url()).hostname === '127.0.0.1'
          ? route.continue()
          : route.abort(),
      );
      await page.goto(server.url + path);
      await page.waitForFunction(
        () =>
          !document.querySelector(':not(:defined)') &&
          !document.documentElement.hasAttribute('data-fonts'),
      );
      await page.evaluate(() => document.fonts.ready);
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });

      const take = async (part: string, selector: string) => {
        await rest(page, selector);
        pictures.set(
          `${name}, ${colorScheme}, ${part}`,
          await page.locator(selector).screenshot(),
        );
      };

      if (name === 'home') {
        // The bar's lines depend on the window's width.
        for (const width of [360, 700]) {
          await page.setViewportSize({ width, height: 900 });
          await take(`bar at ${width}px`, '.recolor');
        }

        await page.setViewportSize({ width: 1280, height: 900 });
        await take('bar', '.recolor');
        await page.locator('.recolor input:checked').focus();
        await page.keyboard.press('ArrowRight');
        await page.waitForFunction(
          () => document.querySelector('#picked-theme')!.textContent !== '',
        );
        await take('bar after an arrow key', '.recolor');
      }

      await page.locator('mx-icon-button.palette').click();
      await page.waitForFunction(() =>
        document.querySelector('#picker')!.matches(':popover-open'),
      );
      await take('popover', '#picker');
      await page.keyboard.press('ArrowRight');
      await take('popover after an arrow key', '#picker');
      await page.close();
    }
  }

  await server.close();
  return pictures;
}

const browser = await launch();
const runs: Array<readonly [Map<string, Buffer>, Map<string, Buffer>]> = [];

for (let run = 0; run < 3; run += 1) {
  runs.push([
    await takePictures(browser, resolve(before!)),
    await takePictures(browser, resolve(after!)),
  ]);
}

await browser.close();

const hash = (picture: Buffer) =>
  createHash('sha256').update(picture).digest('hex').slice(0, 12);
/** A build's forms of a picture with their counts, the most frequent first. */
const formsOf = (build: 0 | 1, name: string) => {
  const counts = new Map<string, number>();
  for (const run of runs) {
    const form = hash(run[build].get(name)!);
    counts.set(form, (counts.get(form) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
};
const [first] = runs[0]!;
let different = 0;

for (const [name, picture] of first) {
  const [old, now] = [formsOf(0, name), formsOf(1, name)];
  const isEqual = old[0]![0] === now[0]![0];
  const others = [old, now].flatMap((forms, build) =>
    forms
      .slice(1)
      .map(
        ([form, count]) =>
          `; ${build ? 'after' : 'before'} also ${form}, ${count} of 3`,
      ),
  );
  different += isEqual ? 0 : 1;
  console.log(
    `${isEqual ? 'equal' : 'DIFFERENT'}  ${old[0]![0]}  ${now[0]![0]}  ${name}${others.join('')}`,
  );
  if (directory)
    await writeFile(
      resolve(directory, `${name.replaceAll(/\W+/gu, '-')}.png`),
      picture,
    );
}

console.log(`${engine}: ${first.size} pictures, ${different} different`);
