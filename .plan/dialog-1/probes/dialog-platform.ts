// Probe for the dialog plan (#659): the platform features the dialog's close reasons and its fade need, in
// Playwright's Chromium, Firefox and WebKit.
//
// node .plan/dialog-1/probes/dialog-platform.ts
//
// The readings:
//   requestClose:  whether HTMLDialogElement has requestClose(), and whether preventDefault() on the `cancel` that it
//                  fires keeps the dialog open, with no user activation;
//   escape twice:  whether a second Escape closes the dialog when the first one's `cancel` was prevented and no
//                  activation came between them;
//   overlay:       CSS.supports for the `overlay` property and for @starting-style;
//   exit:          with an opacity transition, and display and overlay transitioned allow-discrete, 100 ms into the
//                  dialog's 400 ms exit: its opacity, whether it still has a box at the centre of the window, and
//                  whether a page button under it receives a click there.
import { chromium, firefox, webkit } from 'playwright';

const PAGE = `<style>
  dialog { width: 200px; height: 100px; opacity: 1;
    transition: opacity 400ms linear, display 400ms allow-discrete, overlay 400ms allow-discrete; }
  dialog:not([open]) { opacity: 0; }
  @starting-style { dialog[open] { opacity: 0; } }
  #under { position: fixed; inset: 0; }
</style>
<button id="under" onclick="window.underClicks++">Under</button>
<dialog id="d"><button id="in">In</button></dialog>
<script>window.underClicks = 0;</script>`;

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.setContent(PAGE);

  const requestClose = await page.evaluate(() => {
    const d = document.getElementById('d') as HTMLDialogElement;
    if (typeof d.requestClose !== 'function') {
      return 'absent';
    }
    d.showModal();
    d.addEventListener('cancel', (e) => e.preventDefault(), { once: true });
    d.requestClose('x');
    const open = d.open;
    d.close();
    return `present, open after a prevented cancel: ${open}`;
  });
  console.log(`  requestClose: ${requestClose}`);

  await page.evaluate(() => {
    const d = document.getElementById('d') as HTMLDialogElement;
    d.addEventListener('cancel', (e) => e.preventDefault());
    d.showModal();
  });
  await page.click('#in');
  await page.keyboard.press('Escape');
  const afterFirst = await page.evaluate(
    () => (document.getElementById('d') as HTMLDialogElement).open,
  );
  await page.keyboard.press('Escape');
  const afterSecond = await page.evaluate(
    () => (document.getElementById('d') as HTMLDialogElement).open,
  );
  console.log(
    `  escape with cancel prevented: open after the first ${afterFirst}, after the second ${afterSecond}`,
  );

  await page.setContent(PAGE);
  console.log(
    `  supports overlay: ${await page.evaluate(() => CSS.supports('overlay', 'auto'))}, @starting-style: ${await page.evaluate(
      () =>
        CSS.supports('at-rule(@starting-style)') ||
        'CSSStartingStyleRule' in window,
    )}`,
  );

  await page.evaluate(() =>
    (document.getElementById('d') as HTMLDialogElement).showModal(),
  );
  await page.waitForTimeout(500);
  await page.evaluate(() =>
    (document.getElementById('d') as HTMLDialogElement).close(),
  );
  await page.waitForTimeout(100);
  const exit = await page.evaluate(() => {
    const d = document.getElementById('d')!;
    const r = d.getBoundingClientRect();
    return `opacity ${Number(getComputedStyle(d).opacity).toFixed(2)}, box ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`;
  });
  await page.mouse.click(400, 300);
  console.log(
    `  exit at 100 ms: ${exit}, clicks under it: ${await page.evaluate(() => (window as any).underClicks)}`,
  );

  await browser.close();
}
