/**
 * What a text does that takes its enlargement from the browser's variable
 * `env(preferred-text-scale)`, for Q8 of the time pickers' plan.
 *
 * Run from the repository's root:
 * `node .plan/time-pickers-1/probes/preferred-text-scale.ts`
 */
import { chromium } from 'playwright';

/** Each text is "12" at 16px. */
const TEXTS = {
  'no rule': '',
  'variable, 1 to 2':
    'text-size-adjust: calc(100% * clamp(1, env(preferred-text-scale), 2))',
  'variable, 1 to 1.3, fallback 1':
    'text-size-adjust: calc(100% * clamp(1, env(preferred-text-scale, 1), 1.3))',
  'unknown variable, 1 to 2':
    'text-size-adjust: calc(100% * clamp(1, env(no-such-variable), 2))',
  none: 'text-size-adjust: none',
};

const META = '<meta name="text-scale" content="scale">';

const browser = await chromium.launch();
console.log(`chromium ${browser.version()}, a phone emulated, 412x915`);
console.log('The size of each text, where 100% is its own size.');

async function read(
  page: string,
  scale: number,
  meta: 'none' | 'page' | 'frame',
): Promise<void> {
  const context = await browser.newContext({
    viewport: { width: 412, height: 915 },
    isMobile: true,
    hasTouch: true,
  });
  const tab = await context.newPage();
  const session = await context.newCDPSession(tab);
  await session.send('Emulation.setEmulatedOSTextScale', { scale });
  await tab.setContent(
    `<!doctype html><meta name="viewport" content="width=device-width">${
      meta === 'page' ? META : ''
    }<iframe width="400" height="600"></iframe>`,
  );
  const frame = tab.frames()[1]!;
  await frame.setContent(
    `<!doctype html><html style="${page}">${meta === 'frame' ? META : ''}
    <style>body { font: 16px/24px Arial, sans-serif }</style>
    ${Object.entries(TEXTS)
      .map(
        ([name, rule]) =>
          `<div><i title="${name}" style="${rule}">12</i></div>`,
      )
      .join('')}`,
  );
  await tab.waitForTimeout(300);
  const widths = await frame.evaluate(() =>
    [...document.querySelectorAll('i')].map((text) => {
      const range = document.createRange();
      range.selectNodeContents(text);
      return [text.title, range.getBoundingClientRect().width] as const;
    }),
  );
  const own = widths.find(([name]) => name === 'none')![1];
  console.log(
    `\n${page || 'text-size-adjust unset'}; user's scale ${scale}; meta: ${meta}`,
  );
  for (const [name, width] of widths) {
    console.log(`  ${name}: ${Math.round((width / own) * 100)}%`);
  }
  await context.close();
}

for (const page of ['', 'text-size-adjust: 100%', 'text-size-adjust: 200%']) {
  await read(page, 2, 'frame');
}
for (const scale of [0.85, 1, 1.15, 1.3, 2.5]) {
  await read('', scale, 'frame');
}
await read('text-size-adjust: 200%', 2, 'page');
await read('text-size-adjust: 200%', 2, 'none');
await browser.close();
