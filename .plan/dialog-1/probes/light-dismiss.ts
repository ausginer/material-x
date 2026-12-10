// Probe for the dialog plan's amendment on Q3 (#659): what a click outside a modal <dialog> with closedby="any" does
// in a shadow tree, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/dialog-1/probes/light-dismiss.ts
//
// Each case loads a new document. The readings, each after showModal() from a page button that has focus:
//   events:   the dialog's events in order, its returnValue after a close('ok') before the opening, and the focused
//             element, after a real click outside it;
//   prevented: whether the dialog stays open after a click outside when its `cancel` is prevented;
//   inside:   whether a click on the dialog's own box, outside its button, closes it.
import { chromium, firefox, webkit, type Page } from 'playwright';

const PAGE = `<button id="opener">Open</button>
<x-dialog id="d"></x-dialog>
<script>
customElements.define('x-dialog', class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML =
      '<style>dialog{width:200px;height:100px}</style><dialog closedby="any"><button id="in">In</button></dialog>';
  }
  get dialog() { return this.shadowRoot.querySelector('dialog'); }
});
window.log = [];
const d = document.getElementById('d').dialog;
for (const type of ['cancel', 'close']) d.addEventListener(type, (e) => log.push(type + (e.cancelable ? ' cancelable' : '')));
</script>`;

async function open(page: Page): Promise<void> {
  await page.goto('about:blank');
  await page.setContent(PAGE);
  await page.evaluate(async () => {
    const d = (document.getElementById('d') as any).dialog as HTMLDialogElement;
    d.showModal();
    d.close('ok');
    // The close event is queued: let it fire before the log starts.
    await new Promise((resolve) => setTimeout(resolve, 50));
    (window as any).log = [];
  });
  await page.focus('#opener');
  await page.evaluate(() =>
    (document.getElementById('d') as any).dialog.showModal(),
  );
}

const state = (page: Page) =>
  page.evaluate(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    const d = (document.getElementById('d') as any).dialog as HTMLDialogElement;
    return `open ${d.open}, events [${(window as any).log.join(', ')}], returnValue ${JSON.stringify(d.returnValue)}, focus ${document.activeElement?.id}`;
  });

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });

  await open(page);
  await page.mouse.click(5, 5);
  console.log(`  events: ${await state(page)}`);

  await open(page);
  await page.evaluate(() =>
    (document.getElementById('d') as any).dialog.addEventListener(
      'cancel',
      (e: Event) => e.preventDefault(),
    ),
  );
  await page.mouse.click(5, 5);
  console.log(`  prevented: ${await state(page)}`);

  await open(page);
  const box = await page.evaluate(() => {
    const r = (
      document.getElementById('d') as any
    ).dialog.getBoundingClientRect();
    return { x: r.right - 5, y: r.bottom - 5 };
  });
  await page.mouse.click(box.x, box.y);
  console.log(`  inside: ${await state(page)}`);

  await browser.close();
}
