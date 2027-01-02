// Which `click` comes from which pointer, as each engine reports it. From the
// repository root: node .plan/touch-wave-end-1/probes/click-origin.mjs
import { chromium, firefox, webkit } from 'playwright';

const PAGE = `<!doctype html><meta name="viewport" content="width=device-width">
<button id="b" style="position:absolute;left:20px;top:20px;width:100px;height:60px"><span>A</span></button>
<label style="position:absolute;left:20px;top:120px" id="l"><input type="checkbox" id="i">label text</label>
<script>
window.log = [];
for (const id of ['b', 'i'])
  for (const type of ['pointerdown', 'pointerup', 'pointerleave', 'click'])
    document.getElementById(id).addEventListener(type, (e) => log.push(id + ' ' + type + ': ' +
      [e.constructor.name, 'id ' + e.pointerId, 'type ' + JSON.stringify(e.pointerType), 'detail ' + e.detail, 'trusted ' + e.isTrusted].join(', ')));
</script>`;

for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch();
  const context = await browser.newContext({ hasTouch: true });
  const page = await context.newPage();
  console.log(`\n=== ${engine.name()} ${browser.version()} ===`);
  await page.setContent(PAGE);
  for (const [name, act] of [
    ['a tap', () => page.touchscreen.tap(60, 50)],
    ['a second tap', () => page.touchscreen.tap(60, 50)],
    ['a mouse click', () => page.mouse.click(60, 50)],
    [
      'Enter',
      async () => {
        await page.focus('#b');
        await page.keyboard.press('Enter');
      },
    ],
    ['Space', () => page.keyboard.press('Space')],
    [
      "a script's click()",
      () => page.evaluate(() => document.getElementById('b').click()),
    ],
    ['a tap on the label of a checkbox', () => page.touchscreen.tap(80, 130)],
  ]) {
    await page.evaluate(() => {
      log.length = 0;
    });
    await act();
    await page.waitForTimeout(500);
    console.log(name);
    for (const line of await page.evaluate(() => log)) console.log('  ' + line);
  }
  await browser.close();
}
