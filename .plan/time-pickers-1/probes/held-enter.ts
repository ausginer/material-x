// Probe for the time pickers' plan (#939): Enter is held for 16 `keydown` events on a page's button that opens the
// prototype's dialog or `main`'s modal date dialog. No source is changed. A Storybook with both has to run first
// (prototype-p1.md).
//
// node .plan/time-pickers-1/probes/held-enter.ts [port]
import { chromium, firefox, webkit } from 'playwright';

const address = `http://127.0.0.1:${process.argv[2] ?? '6006'}`;
const index = (await (await fetch(`${address}/index.json`)).json()) as {
  entries: Record<string, unknown>;
};
const find = (part: string) =>
  Object.keys(index.entries).find(
    (id) => id.includes(part) && !id.includes('docs'),
  )!;
const CASES = [
  [
    'mx-modal-time-picker',
    'dial',
    '07:30',
    find('time-picker-prototype-p1--in-dialog-12'),
  ],
  [
    'mx-modal-time-picker',
    'input',
    '07:30',
    find('time-picker-prototype-p1--in-dialog-12'),
  ],
  ['mx-modal-date-picker', 'calendar', '2025-08-17', find('date-picker')],
  ['mx-modal-date-picker', 'input', '2025-08-17', find('date-picker')],
] as const;

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`\n${type.name()} ${browser.version()}`);
  for (const [tag, mode, value, story] of CASES) {
    const page = await browser.newPage();
    await page.goto(`${address}/iframe.html?viewMode=story&id=${story}`);
    await page.waitForSelector(tag, { state: 'attached' });
    await page.waitForTimeout(800);
    await page.evaluate(
      ([name, start, time]) => {
        const picker = document.createElement(name!) as any;
        const opener = document.createElement('button');
        const log: string[] = [];
        picker.setAttribute('mode', start);
        picker.setAttribute('value', time);
        opener.textContent = 'Open';
        opener.onclick = () => {
          if (!picker.open) log.push('open');
          picker.showModal();
        };
        for (const type of ['change', 'cancel', 'close']) {
          picker.addEventListener(type, () => log.push(type));
        }
        document.body.append(picker, opener);
        opener.focus();
        Object.assign(window, {
          read: () => `${log.join(' ')}; open at the end: ${picker.open}`,
        });
      },
      [tag, mode, value] as const,
    );
    for (let i = 0; i < 16; i++) {
      await page.keyboard.down('Enter');
      await page.waitForTimeout(40);
    }
    await page.keyboard.up('Enter');
    await page.waitForTimeout(400);
    console.log(
      `${tag} in ${mode}: ${await page.evaluate(() => (window as any).read())}`,
    );
    await page.close();
  }
  await browser.close();
}
