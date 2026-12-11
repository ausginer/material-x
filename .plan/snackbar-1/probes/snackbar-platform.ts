// Probe for the snackbar plan (#669): the platform features that a snackbar in a shadow tree needs, in Playwright's
// Chromium, Firefox and WebKit.
//
// node .plan/snackbar-1/probes/snackbar-platform.ts
//
// The page has `x-snack`, whose shadow root holds `<div popover="manual" class="host">` with a default slot and an
// `action` slot. A page button is focused before each reading. The readings:
//   ariaNotify:      whether Element.prototype and Document.prototype have ariaNotify();
//   show:            after showPopover(), whether the popover is open and which element has focus;
//   escape:          with focus on the slotted action, whether one Escape leaves the manual popover open;
//   hide with focus: with focus moved from the page button to the slotted action, which element has focus after
//                    hidePopover(), at once and two animation frames later;
//   delegatesFocus:  with a second host whose shadow root delegates focus and whose only focusable element is a
//                    slotted button, which element has focus after the host's focus();
//   modal dialog:    with a page `<dialog>` opened by showModal() first, then the popover shown: whether a real click
//                    on the slotted action reaches it, and whether its focus() takes focus;
//   tree:            in Chromium only, the accessibility nodes of the popover with role="status" while open, and of a
//                    polite live region beside it in the shadow tree, through CDP.
import { chromium, firefox, webkit, type Page } from 'playwright';

const PAGE = `<style>
  x-snack::part(impl) { inset: auto 16px 16px 16px; margin: 0; width: 300px; height: 48px; }
</style>
<button id="page">Page</button>
<x-snack id="s">Email archived<button slot="action" id="action" onclick="window.actionClicks++">Undo</button></x-snack>
<x-delegating id="dg"><span>Text</span><button id="dgaction">Act</button></x-delegating>
<dialog id="modal"><button id="inmodal">In</button></dialog>
<script>
  window.actionClicks = 0;
  customElements.define('x-snack', class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).innerHTML =
        '<div popover="manual" class="host" part="impl" role="status"><slot></slot><slot name="action"></slot></div>' +
        '<div class="region" aria-live="polite"></div>';
    }
    get popover() { return this.shadowRoot.querySelector('.host'); }
  });
  customElements.define('x-delegating', class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open', delegatesFocus: true }).innerHTML = '<div><slot></slot></div>';
    }
  });
</script>`;

const active = (page: Page) =>
  page.evaluate(() => {
    let element = document.activeElement;
    while (element?.shadowRoot?.activeElement) {
      element = element.shadowRoot.activeElement;
    }
    return element
      ? `${element.localName}${element.id ? `#${element.id}` : ''}`
      : 'null';
  });

const reset = async (page: Page) => {
  await page.setContent(PAGE);
  await page.focus('#page');
};

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await reset(page);

  console.log(
    `  ariaNotify: Element ${await page.evaluate(() => 'ariaNotify' in Element.prototype)}, Document ${await page.evaluate(
      () => 'ariaNotify' in Document.prototype,
    )}`,
  );

  await page.evaluate(() =>
    (document.getElementById('s') as any).popover.showPopover(),
  );
  console.log(
    `  show: open ${await page.evaluate(() => (document.getElementById('s') as any).popover.matches(':popover-open'))}, focus on ${await active(page)}`,
  );

  await page.focus('#action');
  await page.keyboard.press('Escape');
  console.log(
    `  escape on the action: open ${await page.evaluate(() => (document.getElementById('s') as any).popover.matches(':popover-open'))}`,
  );

  await reset(page);
  await page.evaluate(() =>
    (document.getElementById('s') as any).popover.showPopover(),
  );
  await page.focus('#action');
  await page.evaluate(() =>
    (document.getElementById('s') as any).popover.hidePopover(),
  );
  const atOnce = await active(page);
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  console.log(
    `  hide with focus on the action: focus on ${atOnce} at once, on ${await active(page)} two frames later`,
  );

  await reset(page);
  await page.evaluate(() =>
    (document.getElementById('dg') as HTMLElement).focus(),
  );
  console.log(`  delegatesFocus, host focus(): focus on ${await active(page)}`);

  await reset(page);
  await page.evaluate(() => {
    (document.getElementById('modal') as HTMLDialogElement).showModal();
    (document.getElementById('s') as any).popover.showPopover();
  });
  const box = await page.evaluate(() => {
    const r = document.getElementById('action')!.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await page.mouse.click(box.x, box.y);
  const focused = await page.evaluate(() => {
    document.getElementById('action')!.focus();
    return document.activeElement?.id ?? 'null';
  });
  console.log(
    `  over a modal dialog: clicks on the action ${await page.evaluate(() => (window as any).actionClicks)}, focus() puts focus on ${focused}`,
  );

  if (type === chromium) {
    await reset(page);
    await page.evaluate(() => {
      const s = document.getElementById('s') as any;
      s.popover.showPopover();
      s.shadowRoot.querySelector('.region').textContent = 'Email archived';
    });
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    for (const node of nodes) {
      const live = node.properties?.find((p: any) => p.name === 'live');
      if (live || node.role?.value === 'status') {
        const children = (node.childIds ?? [])
          .map((id: string) => nodes.find((n: any) => n.nodeId === id))
          .map(
            (n: any) =>
              `${n?.role?.value}:${JSON.stringify(n?.name?.value ?? '')}`,
          );
        console.log(
          `  tree: ${node.role?.value} name ${JSON.stringify(node.name?.value ?? '')}, live ${live?.value?.value}, children ${children.join(', ')}`,
        );
      }
    }
  }

  await browser.close();
}
