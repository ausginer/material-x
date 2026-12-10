// Probe for the dialog plan (#659): what a native modal <dialog> in a shadow tree does when the page slots all of its
// content, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/dialog-1/probes/slotted-dialog.ts
//
// The element x-dialog has <dialog><h2 id="headline"><slot name="headline"></h2><slot></slot><slot name="actions">
// </dialog> in an open shadow root, with aria-labelledby="headline" on the dialog. The readings:
//   focus:        the element that showModal() focuses, with nothing marked, with `autofocus` on a slotted button,
//                 and with no focusable content at all;
//   tab:          the focused element after Tab from the last slotted button, and after Shift+Tab from the first;
//   form:         whether a slotted <form method="dialog"> closes the dialog when its submit button is clicked;
//   returnValue:  the dialog's returnValue after close('ok'), showModal() again and Escape;
//   cancel:       whether preventDefault() on `cancel` keeps the dialog open on Escape after a click in it;
//   scrim:        whether a click outside the dialog closes it, with closedby="closerequest" and with "any";
//   nested:       after a second x-dialog opened from a button in the first one closes, the focused element.
import { chromium, firefox, webkit, type Page } from 'playwright';

const DEFINE = `
customElements.define('x-dialog', class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML =
      '<style>dialog{width:300px}</style><dialog aria-labelledby="headline" closedby="closerequest">' +
      '<h2 id="headline"><slot name="headline"></slot></h2><slot></slot><slot name="actions"></slot></dialog>';
  }
  get dialog() { return this.shadowRoot.querySelector('dialog'); }
});`;

const BODY = (
  actions: string,
  content = '<p>Text</p>',
) => `<button id="opener">Open</button>
<x-dialog id="d"><span slot="headline">Title</span>${content}${actions}</x-dialog>
<x-dialog id="d2"><span slot="headline">Second</span><button slot="actions" id="close2">Close</button></x-dialog>
<script>${DEFINE}</script>`;

const ACTIONS =
  '<button slot="actions" id="cancel">Cancel</button><button slot="actions" id="ok">OK</button>';

function focused(page: Page): Promise<string> {
  return page.evaluate(() => {
    const active = document.activeElement;
    const inner = active?.shadowRoot?.activeElement;
    if (inner) {
      return `${active!.id} shadow ${inner.localName}${inner.id ? `#${inner.id}` : ''}`;
    }
    return active
      ? `${active.localName}${active.id ? `#${active.id}` : ''}`
      : 'null';
  });
}

async function open(page: Page, id = 'd'): Promise<void> {
  await page.focus('#opener');
  await page.evaluate(
    (i) => (document.getElementById(i) as any).dialog.showModal(),
    id,
  );
}

const isOpen = (page: Page, id = 'd') =>
  page.evaluate((i) => (document.getElementById(i) as any).dialog.open, id);

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const page = await browser.newPage();

  await page.setContent(BODY(ACTIONS));
  await open(page);
  console.log(`  focus, nothing marked: ${await focused(page)}`);

  await page.setContent(BODY(ACTIONS.replace('id="ok"', 'id="ok" autofocus')));
  await open(page);
  console.log(`  focus, autofocus on the slotted OK: ${await focused(page)}`);

  await page.setContent(BODY(''));
  await open(page);
  console.log(`  focus, no focusable content: ${await focused(page)}`);

  await page.setContent(BODY(ACTIONS));
  await open(page);
  await page.focus('#ok');
  await page.keyboard.press('Tab');
  console.log(`  tab from the last button: ${await focused(page)}`);
  await page.focus('#cancel');
  await page.keyboard.press('Shift+Tab');
  console.log(`  shift+tab from the first button: ${await focused(page)}`);

  await page.setContent(
    BODY(
      '',
      '<form method="dialog"><button id="submit" value="yes">Submit</button></form>',
    ),
  );
  await open(page);
  await page.click('#submit');
  console.log(`  form method=dialog, open after submit: ${await isOpen(page)}`);

  await page.setContent(BODY(ACTIONS));
  await open(page);
  await page.evaluate(() =>
    (document.getElementById('d') as any).dialog.close('ok'),
  );
  await open(page);
  await page.keyboard.press('Escape');
  console.log(
    `  returnValue after close('ok'), reopen, Escape: ${JSON.stringify(
      await page.evaluate(
        () => (document.getElementById('d') as any).dialog.returnValue,
      ),
    )}`,
  );

  await page.setContent(BODY(ACTIONS));
  await open(page);
  await page.evaluate(() =>
    (document.getElementById('d') as any).dialog.addEventListener(
      'cancel',
      (e: Event) => e.preventDefault(),
    ),
  );
  await page.click('#cancel');
  await page.keyboard.press('Escape');
  console.log(`  cancel prevented, open after Escape: ${await isOpen(page)}`);

  for (const closedby of ['closerequest', 'any']) {
    await page.setContent(BODY(ACTIONS));
    await page.evaluate(
      (c) =>
        (document.getElementById('d') as any).dialog.setAttribute(
          'closedby',
          c,
        ),
      closedby,
    );
    await open(page);
    await page.mouse.click(5, 5);
    console.log(
      `  closedby=${closedby}, open after a click outside: ${await isOpen(page)}`,
    );
  }

  await page.setContent(
    BODY(
      ACTIONS.replace(
        'id="ok"',
        'id="ok" onclick="document.getElementById(\'d2\').dialog.showModal()"',
      ),
    ),
  );
  await open(page);
  await page.click('#ok');
  console.log(`  nested, focus in the second: ${await focused(page)}`);
  await page.keyboard.press('Escape');
  console.log(
    `  nested, focus after the second closes: ${await focused(page)}, first open: ${await isOpen(page)}`,
  );

  await browser.close();
}
