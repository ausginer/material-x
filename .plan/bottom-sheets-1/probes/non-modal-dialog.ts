// Probe for the bottom sheets plan (#682): what a non-modal <dialog> in a shadow tree does, opened with show(),
// in Playwright's Chromium, Firefox and WebKit. It decides whether the standard sheet can be the modal sheet's
// element opened with show().
//
// node .plan/bottom-sheets-1/probes/non-modal-dialog.ts
//
// Each case loads a new document with a page button (#opener, focused before the opening), a page button (#page) at
// the window's top, and a positioned page element (#cover, z-index 1) that overlaps the dialog's place. The dialog is
// fixed at the window's bottom. Readings:
//   closedBy: the closedBy IDL value with the attribute absent, open with show() and with showModal();
//   opened:   after show(), the focused element, :modal, and what elementFromPoint finds at #page and over #cover;
//   escape:   Escape with focus on the dialog's button, and with focus on #page, for closedby absent, closerequest, any;
//   outside:  a real click on #page, for closedby absent, closerequest, any: open, events, focus;
//   switch:   showModal() on a dialog open with show(), and show() on one open with showModal();
//   request:  requestClose('x') on a non-modal dialog for closedby absent and closerequest.
import { chromium, firefox, webkit, type Page } from 'playwright';

const page = (closedby: string | null) => `<style>
  body { margin: 0; height: 2000px; }
  #page { position: absolute; top: 10px; left: 10px; }
  #cover { position: fixed; left: 0; right: 0; bottom: 0; height: 40px; z-index: 1; background: red; }
</style>
<button id="page">Page</button>
<button id="opener" style="position:absolute;top:60px;left:10px">Open</button>
<div id="cover"></div>
<x-sheet id="d"></x-sheet>
<script>
customElements.define('x-sheet', class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML =
      '<style>dialog{position:fixed;inset:auto 0 0 0;margin:0;width:auto;max-width:none;height:100px;border:0;padding:0;background:#ccc}</style>' +
      '<dialog ${closedby === null ? '' : `closedby="${closedby}"`}><button id="in">In</button></dialog>';
  }
  get dialog() { return this.shadowRoot.querySelector('dialog'); }
});
window.log = [];
const d = document.getElementById('d').dialog;
for (const type of ['cancel', 'close']) d.addEventListener(type, (e) => log.push(type + (e.cancelable ? ' cancelable' : '')));
document.getElementById('page').addEventListener('click', () => log.push('page click'));
</script>`;

async function load(
  p: Page,
  closedby: string | null,
  open: 'show' | 'showModal' = 'show',
): Promise<void> {
  await p.goto('about:blank');
  await p.setContent(page(closedby));
  await p.focus('#opener');
  await p.evaluate(
    (open) =>
      ((document.getElementById('d') as any).dialog as HTMLDialogElement)[
        open
      ](),
    open,
  );
}

const state = (p: Page) =>
  p.evaluate(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    const d = (document.getElementById('d') as any).dialog as HTMLDialogElement;
    const root = document.getElementById('d')!.shadowRoot!;
    const focus = root.activeElement?.id
      ? 'shadow ' + (root.activeElement.id || root.activeElement.localName)
      : document.activeElement?.id || document.activeElement?.localName;
    return `open ${d.open}, events [${(window as any).log.join(', ')}], focus ${focus}`;
  });

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const p = await browser.newPage({ viewport: { width: 800, height: 600 } });

  for (const open of ['show', 'showModal'] as const) {
    await load(p, null, open);
    console.log(
      `  closedBy, absent, ${open}: ${await p.evaluate(() => (document.getElementById('d') as any).dialog.closedBy)}`,
    );
  }

  await load(p, null);
  console.log(
    `  opened: ${await p.evaluate(() => {
      const host = document.getElementById('d')!;
      const d = (host as any).dialog as HTMLDialogElement;
      const atPage = document.elementFromPoint(15, 15);
      const atCover = document.elementFromPoint(400, 580);
      return (
        'focus ' +
        document.activeElement?.id +
        ', :modal ' +
        d.matches(':modal') +
        ', at #page ' +
        (atPage?.id || atPage?.localName) +
        ', over #cover ' +
        (atCover?.id || atCover?.localName)
      );
    })}`,
  );

  for (const closedby of [null, 'closerequest', 'any']) {
    await load(p, closedby);
    await p.evaluate(() =>
      (document.getElementById('d') as any).shadowRoot
        .getElementById('in')
        .focus(),
    );
    await p.keyboard.press('Escape');
    console.log(`  escape inside, closedby ${closedby}: ${await state(p)}`);

    await load(p, closedby);
    await p.focus('#page');
    await p.keyboard.press('Escape');
    console.log(
      `  escape on the page, closedby ${closedby}: ${await state(p)}`,
    );

    await load(p, closedby);
    await p.mouse.click(15, 15);
    console.log(`  click on #page, closedby ${closedby}: ${await state(p)}`);
  }

  for (const [first, second] of [
    ['show', 'showModal'],
    ['showModal', 'show'],
  ] as const) {
    await load(p, null, first);
    console.log(
      `  switch, ${second}() on a dialog open with ${first}(): ${await p.evaluate(
        (second) => {
          const d = (document.getElementById('d') as any)
            .dialog as HTMLDialogElement;
          try {
            d[second]();
            return 'no throw, :modal ' + d.matches(':modal');
          } catch (e) {
            return 'throws ' + (e as Error).name;
          }
        },
        second,
      )}`,
    );
  }

  for (const closedby of [null, 'closerequest']) {
    await load(p, closedby);
    await p.evaluate(() =>
      (document.getElementById('d') as any).dialog.requestClose('x'),
    );
    console.log(
      `  requestClose('x'), closedby ${closedby}: ${await state(p)}, returnValue ${await p.evaluate(() => JSON.stringify((document.getElementById('d') as any).dialog.returnValue))}`,
    );
  }

  await browser.close();
}
