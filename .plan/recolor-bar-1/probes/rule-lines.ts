/*
 * The architect's probe for revision 2 of #1278: at each width of the window
 * around the bounds, the lines of Home's bar "Recolor this page" with the
 * repair, with the issue's first two rules alone, and with the rules from
 * before the repair. The last two are added to the repaired page as styles.
 *
 * Run from the repository's root, after a build of the site:
 *   SITE_ENGINE=firefox node .plan/recolor-bar-1/probes/rule-lines.ts
 */
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
  openPage,
  waitForChrome,
} from '../../../packages/site/tests/support/site.ts';

const TWO_RULES = `
  @media (width < 600px) {
    .recolor .controls .seeds { flex-basis: auto !important; }
  }
`;
const BEFORE = `
  ${TWO_RULES}
  .recolor .recolor-label { flex-basis: auto !important; }
  @media (width >= 600px) {
    .recolor .selection { margin-inline-start: auto !important; }
  }
`;
const RANGES = [
  [485, 530],
  [585, 615],
  [1155, 1201],
] as const;

const server = await serveSite(DIST);
const browser = await launchBrowser();

for (const [name, css] of [
  ['the repair', '/* nothing added */'],
  ['two rules', TWO_RULES],
  ['before', BEFORE],
] as const) {
  const page = await openPage(browser, {
    viewport: { width: 480, height: 900 },
  });
  await page.goto(server.url);
  await waitForChrome(page);
  await page.waitForFunction(() => !document.querySelector(':not(:defined)'));
  await page.addStyleTag({ content: css });

  let last = '';

  for (const [from, to] of RANGES) {
    for (let width = from; width <= to; width += 1) {
      await page.setViewportSize({ width, height: 900 });
      const lines = await page.evaluate(() => {
        const found: Array<{ middle: number; names: string[] }> = [];

        for (const [part, selector] of [
          ['label', '.recolor-label'],
          ['seeds', '.recolor .seeds'],
          ['variants', '.recolor mx-connected-button-group'],
          ['dark', '.recolor .dark'],
          ['text', '.recolor .selection'],
        ] as const) {
          const { top, bottom } = document
            .querySelector(selector)!
            .getBoundingClientRect();
          const middle = (top + bottom) / 2;
          const line = found.find(
            (other) => Math.abs(other.middle - middle) < 8,
          );

          if (line) {
            line.names.push(part);
          } else {
            found.push({ middle, names: [part] });
          }
        }

        return `${found.length} lines: ${found
          .sort((a, b) => a.middle - b.middle)
          .map(({ names }) => names.join(' '))
          .join(' / ')}`;
      });

      if (lines !== last) {
        process.stdout.write(`${ENGINE}, ${name}, ${width}px: ${lines}\n`);
        last = lines;
      }
    }
  }

  await page.context().close();
}

await browser.close();
await server.close();
