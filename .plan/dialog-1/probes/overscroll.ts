// Probe for row D4 of the dialog plan (#659): whether a wheel past the end of a scroller in an open modal <dialog>
// scrolls the page, with and without `overscroll-behavior: contain`, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/dialog-1/probes/overscroll.ts
//
// The scroller is a light-DOM <div> in a plain <dialog>, with no shadow tree, in the top document and, as Vitest's
// browser mode runs a test, in an iframe as large as the window. Playwright's wheel, at the scroller's centre, first
// scrolls it to its end, then turns three more times. The readings are the scroll position of the scroller's
// document after each of the three.
import { chromium, firefox, webkit, type Page } from 'playwright';

function html(overscroll: string): string {
  return `<div style="block-size: 10000px"></div>
<dialog id="d" style="position: fixed; inset: 100px; margin: 0">
  <div id="s" style="block-size: 200px; overflow: auto; overscroll-behavior: ${overscroll}">
    <div style="block-size: 400px">Content</div>
  </div>
</dialog>
<script>document.getElementById('d').showModal();</script>`;
}

async function settle(page: Page): Promise<void> {
  await page.evaluate(
    async () =>
      await new Promise((resolve) => {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => setTimeout(resolve, 300)),
        );
      }),
  );
}

async function read(
  page: Page,
  overscroll: string,
  framed: boolean,
): Promise<number[]> {
  if (framed) {
    await page.setContent(
      '<iframe style="position: fixed; inset: 0; inline-size: 100%; block-size: 100%; border: 0"></iframe>',
    );
    await page
      .locator('iframe')
      .evaluate((frame: HTMLIFrameElement, content) => {
        frame.srcdoc = content;
      }, html(overscroll));
    await page.waitForFunction(
      () =>
        document
          .querySelector('iframe')
          ?.contentDocument?.getElementById('s') != null,
    );
  } else {
    await page.setContent(html(overscroll));
  }

  const document = framed ? page.frames()[1]! : page.mainFrame();
  const box = (await document.locator('#s').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 1000);
  await settle(page);
  const readings: number[] = [];

  for (let step = 0; step < 3; step += 1) {
    await page.mouse.wheel(0, 300);
    await settle(page);
    readings.push(await document.evaluate(() => scrollY));
  }

  return readings;
}

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  const tab = await browser.newPage();
  console.log(`${type.name()} ${browser.version()}`);

  for (const framed of [false, true]) {
    for (const overscroll of ['contain', 'auto']) {
      const readings = await read(tab, overscroll, framed);
      console.log(
        `  ${framed ? 'iframe' : 'top'}, ${overscroll}: scrollY ${JSON.stringify(readings)}`,
      );
    }
  }

  await browser.close();
}
