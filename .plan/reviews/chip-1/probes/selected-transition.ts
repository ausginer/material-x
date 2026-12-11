// Feature-proof probe for #690, C19 (RD-154 property 16): whether each engine runs a 200ms background-color
// transition added to a filter chip's button when `selected` changes, read as C19's rows read it: the button's
// computed colour in the next frame against its settled one, and the animations of the host's subtree and of its
// shadow root. Mutation R7 adds that transition; this probe adds it as a sheet instead of a source change.
// node selected-transition.ts <packages/material-x, built> <engine>
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [MX, ENGINE] = process.argv.slice(2) as [string, string];
const dir = await mkdtemp(join(tmpdir(), 'chip-selected-transition-'));
await writeFile(
  join(dir, 'entry.js'),
  `import ${JSON.stringify(join(MX, 'chip/filter-chip.js'))};`,
);
const build = await rolldown({
  input: join(dir, 'entry.js'),
  platform: 'browser',
});
const { output } = await build.generate({ format: 'iife' });
const code = output
  .filter((c) => c.type === 'chunk')
  .map((c) => (c as { code: string }).code)
  .join('\n');
const file = join(dir, 'index.html');
await writeFile(
  file,
  `<!doctype html><body><mx-filter-chip id=c>Images</mx-filter-chip><script>${code}</script></body>`,
);
const browser = await { chromium, firefox, webkit }[
  ENGINE as 'chromium'
]!.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(file).href);
const read = await page.evaluate(async () => {
  const frame = () =>
    new Promise((r) => requestAnimationFrame(() => r(undefined)));
  const chip = document.querySelector('#c') as HTMLElement & {
    selected: boolean;
  };
  const sheet = new CSSStyleSheet();
  sheet.replaceSync('.host { transition: background-color 200ms; }');
  chip.shadowRoot!.adoptedStyleSheets = [
    ...chip.shadowRoot!.adoptedStyleSheets,
    sheet,
  ];
  const button = chip.shadowRoot!.querySelector('button')!;
  await frame();
  await frame();
  const before = getComputedStyle(button).backgroundColor;
  chip.selected = true;
  await frame();
  const next = getComputedStyle(button).backgroundColor;
  const subtree = chip.getAnimations({ subtree: true }).length;
  const shadow =
    'getAnimations' in chip.shadowRoot!
      ? chip.shadowRoot!.getAnimations().length
      : 'no ShadowRoot.getAnimations';
  const own = button.getAnimations().length;
  await new Promise((r) => setTimeout(r, 400));
  return {
    mediaReduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
    transition: getComputedStyle(button).transition,
    before,
    next,
    settled: getComputedStyle(button).backgroundColor,
    subtree,
    shadow,
    own,
  };
});
console.log(`# ${ENGINE}`, JSON.stringify(read));
await browser.close();
