// Probe for the bottom sheets plan (#682), P1: how the standard sheet, a <dialog> of a shadow tree opened with
// show(), is drawn above the page, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/bottom-sheets-1/probes/standard-layer.ts
//
// Three candidates, each an <x-sheet> whose shadow tree holds the dialog:
//   dialog-popover:  <dialog popover="manual">; opened by show(), then showPopover(); closed by close(), and the
//                    dialog's close listener hides the popover;
//   wrapper-popover: <div popover="manual"><dialog></dialog></div>; opened by the wrapper's showPopover(), then the
//                    dialog's show(); closed by close(), and the close listener hides the wrapper;
//   dialog-popover+return: dialog-popover, and the sheet returns focus itself: the first focusin of the dialog after
//                    an opening keeps the element that focus came from, and close() focuses that element, when focus
//                    is in the sheet, and hides the popover before it closes the dialog;
//   z-index:         the dialog, fixed, with z-index 2147483647.
// Each case loads a new document with a focused page button (#opener), a page button (#page), a positioned page
// element (#cover, z-index 10) over the sheet's place, a page popover (#pop) and a page dialog (#modal) that open
// over the sheet's place. The sheet is in a stacking context of the page (#ctx, z-index 0), which a later page element
// (#cover2, z-index 1) overlaps on the window's last 10px. Readings, for each candidate:
//   order:   whether the opening throws, in each order of show() and showPopover();
//   opened:  open, :modal, :popover-open, the focused element, the role that Playwright's ARIA snapshot reads, and
//            what elementFromPoint finds over the sheet with #cover there, and over #cover2;
//   page:    whether a real click on #page reaches it while the sheet is open;
//   later:   what elementFromPoint finds over the sheet after #pop's showPopover(), and after #modal's showModal();
//   closed:  after close(), open, :popover-open, the events, the focused element, and the sheet's box;
//   modal:   showModal() on the same dialog after the standard sheet closed: whether it throws, :modal, and
//            elementFromPoint over the sheet; then close() and show() again.
import { chromium, firefox, webkit, type Page } from 'playwright';

type Candidate =
  | 'dialog-popover'
  | 'dialog-popover+return'
  | 'wrapper-popover'
  | 'z-index';

const CANDIDATES: readonly Candidate[] = [
  'dialog-popover',
  'dialog-popover+return',
  'wrapper-popover',
  'z-index',
];

const html = (
  candidate: Candidate,
  order: 'show-first' | 'popover-first',
) => `<style>
  body { margin: 0; height: 2000px; }
  #page { position: absolute; top: 10px; left: 10px; }
  #opener { position: absolute; top: 60px; left: 10px; }
  #cover { position: fixed; left: 0; right: 0; bottom: 0; height: 40px; z-index: 10; background: red; }
  #ctx { position: relative; z-index: 0; }
  #cover2 { position: fixed; left: 0; right: 0; bottom: 0; height: 10px; z-index: 1; background: green; }
  #pop { position: fixed; inset: auto 0 0 0; margin: 0; width: 100%; height: 30px; border: 0; background: blue; }
  #modal { height: 50px; }
</style>
<button id="page">Page</button>
<button id="opener">Open</button>
<div id="cover"></div>
<div id="pop" popover="manual"></div>
<dialog id="modal">Modal</dialog>
<div id="ctx"><x-sheet id="s" aria-label="Sheet"></x-sheet></div>
<div id="cover2"></div>
<script>
const CANDIDATE = '${candidate}'.replace('+return', '');
const RETURN = '${candidate}'.endsWith('+return');
const ORDER = '${order}';
const dialogStyle = 'dialog{position:fixed;inset:auto 0 0 0;margin:0;width:auto;max-width:none;height:100px;border:0;padding:0;background:#ccc}' +
  (CANDIDATE === 'z-index' ? 'dialog{z-index:2147483647}' : '') +
  (CANDIDATE === 'wrapper-popover' ? '.wrap{inset:auto 0 0 0;margin:0;padding:0;border:0;width:auto;height:100px;overflow:visible;background:none}' : '');
customElements.define('x-sheet', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const inner = '<button id="in">In</button>';
    root.innerHTML = '<style>' + dialogStyle + '</style>' + (
      CANDIDATE === 'dialog-popover' ? '<dialog popover="manual">' + inner + '</dialog>' :
      CANDIDATE === 'wrapper-popover' ? '<div class="wrap" popover="manual"><dialog>' + inner + '</dialog></div>' :
      '<dialog>' + inner + '</dialog>');
    this.dialog = root.querySelector('dialog');
    this.layer = CANDIDATE === 'wrapper-popover' ? root.querySelector('.wrap') : CANDIDATE === 'dialog-popover' ? this.dialog : null;
    this.internals = this.attachInternals();
    this.dialog.addEventListener('focusin', (event) => {
      if (this.returnTo === undefined) this.returnTo = event.relatedTarget;
    });
    this.dialog.addEventListener('close', () => {
      if (this.layer && this.layer.matches(':popover-open')) this.layer.hidePopover();
    });
  }
  close() {
    if (RETURN) {
      if (this.returnTo && this.contains(document.activeElement)) this.returnTo.focus();
      this.returnTo = undefined;
      this.layer.hidePopover();
    }
    this.dialog.close();
  }
  show() {
    if (this.layer && ORDER === 'popover-first') { this.layer.showPopover(); this.dialog.show(); return; }
    this.dialog.show();
    if (this.layer) this.layer.showPopover();
  }
});
window.log = [];
const s = document.getElementById('s');
for (const type of ['cancel', 'close', 'toggle']) s.dialog.addEventListener(type, () => log.push(type));
document.getElementById('page').addEventListener('click', () => log.push('page click'));
</script>`;

async function load(
  p: Page,
  candidate: Candidate,
  order: 'show-first' | 'popover-first' = 'show-first',
): Promise<string> {
  await p.goto('about:blank');
  await p.setContent(html(candidate, order));
  await p.focus('#opener');
  return await p.evaluate(() => {
    try {
      (document.getElementById('s') as any).show();
      return 'opens';
    } catch (e) {
      return 'throws ' + (e as Error).name + ': ' + (e as Error).message;
    }
  });
}

const at = (p: Page, y = 585) =>
  p.evaluate((y) => {
    const element = document.elementFromPoint(400, y);
    return element?.id || element?.localName || 'nothing';
  }, y);

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const p = await browser.newPage({ viewport: { width: 800, height: 600 } });

  for (const candidate of CANDIDATES) {
    console.log(`  ${candidate}`);

    if (candidate !== 'z-index') {
      for (const order of ['show-first', 'popover-first'] as const) {
        console.log(`    order ${order}: ${await load(p, candidate, order)}`);
      }
    }

    console.log(`    open: ${await load(p, candidate)}`);
    const opened = await p.evaluate(() => {
      const s = document.getElementById('s') as any;
      const d = s.dialog as HTMLDialogElement;
      const root = s.shadowRoot as ShadowRoot;
      return `open ${d.open}, :modal ${d.matches(':modal')}, :popover-open ${s.layer ? s.layer.matches(':popover-open') : '-'}, focus ${document.activeElement?.id}/${root.activeElement?.localName ?? '-'}`;
    });
    console.log(
      `    opened: ${opened}, over #cover ${await at(p)}, over #cover2 ${await at(p, 597)}`,
    );
    const snapshot = await p.locator('body').ariaSnapshot();
    console.log(
      `    aria: ${
        snapshot
          .split('\n')
          .filter((line) => /dialog/.test(line))
          .join(' | ')
          .trim() || 'no dialog'
      }`,
    );

    await p.mouse.click(15, 15);
    console.log(
      `    page: ${await p.evaluate(() => `events [${(window as any).log.join(', ')}], at #page ${document.elementFromPoint(15, 15)?.id}`)}`,
    );
    await p.evaluate(() =>
      (document.getElementById('pop') as HTMLElement).showPopover(),
    );
    console.log(`    later popover: over the sheet ${await at(p)}`);
    await p.evaluate(() =>
      (document.getElementById('pop') as HTMLElement).hidePopover(),
    );
    await p.evaluate(() =>
      (document.getElementById('modal') as HTMLDialogElement).showModal(),
    );
    console.log(`    later modal dialog: over the sheet ${await at(p)}`);
    await p.evaluate(() =>
      (document.getElementById('modal') as HTMLDialogElement).close(),
    );

    await p.focus('#page');
    await p.evaluate(() =>
      (document.getElementById('s') as any).shadowRoot
        .getElementById('in')
        .focus(),
    );
    await p.evaluate(() => (document.getElementById('s') as any).close());
    const closed = await p.evaluate(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      const s = document.getElementById('s') as any;
      const d = s.dialog as HTMLDialogElement;
      return `open ${d.open}, :popover-open ${s.layer ? s.layer.matches(':popover-open') : '-'}, events [${(window as any).log.join(', ')}], focus ${document.activeElement?.id}, box ${d.getClientRects().length}`;
    });
    console.log(`    closed: ${closed}, over the sheet ${await at(p)}`);

    const modal = await p.evaluate(async () => {
      const s = document.getElementById('s') as any;
      const d = s.dialog as HTMLDialogElement;
      let result: string;
      try {
        d.showModal();
        result = `opens, :modal ${d.matches(':modal')}`;
      } catch (e) {
        result = 'throws ' + (e as Error).name;
      }
      const element = document.elementFromPoint(400, 590);
      result += `, over the sheet ${element?.id || element?.localName}`;
      d.close();
      await new Promise((resolve) => setTimeout(resolve, 50));
      try {
        s.show();
        result += `; show() again: open ${d.open}, :modal ${d.matches(':modal')}`;
      } catch (e) {
        result += '; show() again throws ' + (e as Error).name;
      }
      return result;
    });
    console.log(`    then showModal(): ${modal}`);
    console.log(`    and over #cover: ${await at(p)}`);
  }

  await browser.close();
}
