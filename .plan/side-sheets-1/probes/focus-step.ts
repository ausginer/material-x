// Probe for reviewer-4 and mutation m14 of the side sheet's feature proof (#937, repo:RD-221), in Playwright's Chromium,
// Firefox and WebKit.
//
// node .plan/side-sheets-1/probes/focus-step.ts
//
// A native modal dialog changes to the standard form as the production hook does it: close(), and show() while the dialog
// is inert. The active element is read after each step, with focus in the dialog, and in a modal dialog over it.
import { chromium, firefox, webkit } from 'playwright';

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await engine.launch();
  const page = await browser.newPage();
  await page.setContent(
    '<button id="opener">Open</button><dialog id="sheet"><input id="field"></dialog><dialog id="confirm"><button id="yes">Yes</button></dialog>',
  );
  console.log(name, browser.version());

  for (const isCovered of [false, true]) {
    const steps = await page.evaluate((isCovered) => {
      const find = <T extends HTMLElement>(id: string) =>
        document.getElementById(id) as T;
      const sheet = find<HTMLDialogElement>('sheet');
      const confirm = find<HTMLDialogElement>('confirm');
      const read: string[] = [];
      const step = (label: string) => {
        const active = document.activeElement!;
        read.push(label + ' ' + (active.id || active.localName));
      };
      find('opener').focus();
      sheet.showModal();
      find('field').focus();

      if (isCovered) {
        confirm.showModal();
        find('yes').focus();
      }

      step('before');
      sheet.close();
      step('close()');
      sheet.inert = true;
      sheet.show();
      step('show()');
      sheet.inert = false;
      sheet.close();
      confirm.close();

      return read.join(', ');
    }, isCovered);
    console.log(
      '  ' + (isCovered ? 'a dialog over it: ' : 'nothing over it: ') + steps,
    );
  }

  await browser.close();
}
