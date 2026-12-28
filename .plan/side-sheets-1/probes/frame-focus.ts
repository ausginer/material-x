// Probe for a field in a frame at a change of variant (#937, repo:RD-221 property 7), in Playwright's Chromium, Firefox
// and WebKit.
//
// node .plan/side-sheets-1/probes/frame-focus.ts
//
// A native dialog holds a frame. A click focuses the frame's field, and the caret is at 3. The dialog changes to its other
// form as the production hook does it: close(), and the other method while the dialog is inert. The frame gets its
// focus() if it has lost the focus. Then a real key is typed, X.
//
// drawn:     the closed dialog is still drawn, as the sheet is for its closing's motion
// not drawn: the dialog has display: none during close(), as in probes/focus-at-change.ts, whose closed dialog has none
import { chromium, firefox, webkit } from 'playwright';

const PAGE =
  '<!doctype html><style>dialog { display: block; }</style><button id="opener">Open</button><dialog id="sheet"><iframe id="frame" srcdoc="<input id=x value=abcdef style=width:150px;height:30px>"></iframe></dialog>';

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await engine.launch();
  const page = await browser.newPage();
  console.log(name, browser.version());

  for (const isDrawn of [true, false]) {
    const reads: string[] = [];

    for (const modal of [true, false]) {
      await page.setContent(PAGE);
      const field = page.frameLocator('#frame').locator('#x');
      await field.waitFor({ state: 'attached' });
      await page.evaluate((modal) => {
        document.getElementById('opener')!.focus();
        const sheet = document.getElementById('sheet') as HTMLDialogElement;

        if (modal) {
          sheet.show();
        } else {
          sheet.showModal();
        }
      }, modal);
      await field.click();
      await field.evaluate((element) =>
        (element as HTMLInputElement).setSelectionRange(3, 3),
      );
      const active = await page.evaluate(
        ({ modal, isDrawn }) => {
          const sheet = document.getElementById('sheet') as HTMLDialogElement;
          const frame = document.getElementById('frame')!;
          sheet.style.display = isDrawn ? '' : 'none';
          sheet.close();
          sheet.style.display = '';
          sheet.inert = true;

          if (modal) {
            sheet.showModal();
          } else {
            sheet.show();
          }

          sheet.inert = false;

          if (document.activeElement !== frame) {
            frame.focus();
          }

          return document.activeElement!.id;
        },
        { modal, isDrawn },
      );
      await page.waitForTimeout(100);
      await page.keyboard.press('X');
      reads.push('active ' + active + ', field ' + (await field.inputValue()));
    }

    console.log(
      '  ' +
        (isDrawn ? 'drawn: ' : 'not drawn: ') +
        'to modal ' +
        reads[0] +
        '; to standard ' +
        reads[1],
    );
  }

  await browser.close();
}
