// Probe for the snackbar plan (#669): a host that is a polite `status` live region through its internals, whose
// shadow tree holds a manual popover with the snackbar's slots, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/snackbar-1/probes/snackbar-status.ts
//
// `x-status` sets `internals.role = 'status'` and is a fixed box of no size. Its shadow root holds
// `<div popover="manual" class="host" part="impl">` with a default slot and an `action` slot. The readings:
//   internals:      whether ElementInternals has `role`;
//   box:            the host's box, and whether it is a flex item: the page's flex container with a 10px gap holds a
//                   10px block, the host and another 10px block, and the probe reads the second block's offset;
//   escape:         with the snackbar inside an open modal `<dialog>`'s content and focus on its slotted action, an
//                   Escape whose keydown the popover's listener closes the popover, and prevents or doesn't: whether
//                   the popover and the dialog are open after it; and, before that, whether a real click on the
//                   action reaches it;
//   tree:           in Chromium only, through CDP: the host's node closed, then open, then open after the slotted
//                   text changes, with its role, its live property and its descendants' text.
import { chromium, firefox, webkit, type Page } from 'playwright';

const PAGE = `<style>
  #row { display: flex; gap: 10px; }
  #row > div { width: 10px; height: 10px; }
  x-status::part(impl) { inset: auto 16px 16px 16px; margin: 0; width: 300px; height: 48px; }
</style>
<div id="row"><div></div><x-status id="s">Email archived<button slot="action" id="action" onclick="window.actionClicks++">Undo</button></x-status><div id="after"></div></div>
<dialog id="modal"><button id="inmodal">In</button></dialog>
<script>
  window.actionClicks = 0;
  customElements.define('x-status', class extends HTMLElement {
    constructor() {
      super();
      const internals = this.attachInternals();
      internals.role = 'status';
      this.attachShadow({ mode: 'open' }).innerHTML =
        '<style>:host { position: fixed; inline-size: 0; block-size: 0; }</style>' +
        '<div popover="manual" class="host" part="impl"><slot></slot><slot name="action"></slot></div>';
      const popover = this.popoverElement;
      popover.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          popover.hidePopover();
          if (!window.keepDefault) event.preventDefault();
        }
      });
    }
    get popoverElement() { return this.shadowRoot.querySelector('.host'); }
  });
</script>`;

const tree = async (page: Page, label: string) => {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const byId = new Map(nodes.map((n: any) => [n.nodeId, n]));
  const text = (n: any): string[] =>
    (n.childIds ?? []).flatMap((id: string) => {
      const c: any = byId.get(id);
      if (!c) return [];
      const own =
        c.role?.value === 'StaticText'
          ? [JSON.stringify(c.name?.value)]
          : c.ignored || c.role?.value === 'InlineTextBox'
            ? []
            : [c.role?.value];
      return [...own, ...text(c)];
    });
  const status = nodes.filter((n: any) => n.role?.value === 'status');
  for (const node of status) {
    const live = node.properties?.find((p: any) => p.name === 'live');
    console.log(
      `  tree ${label}: status, live ${live?.value?.value}, below it ${text(node).join(' ') || 'nothing'}`,
    );
  }
  if (status.length === 0) console.log(`  tree ${label}: no status node`);
  await cdp.detach();
};

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.setContent(PAGE);

  console.log(
    `  internals: role ${await page.evaluate(() => 'role' in ElementInternals.prototype)}`,
  );
  console.log(
    `  box: ${await page.evaluate(() => {
      const r = document.getElementById('s')!.getBoundingClientRect();
      return `${r.width}x${r.height}, the block after it at x ${document.getElementById('after')!.getBoundingClientRect().x}`;
    })}`,
  );

  if (type === chromium) {
    await tree(page, 'closed');
    await page.evaluate(() =>
      (document.getElementById('s') as any).popoverElement.showPopover(),
    );
    await tree(page, 'open');
    await page.evaluate(() => {
      document.getElementById('s')!.firstChild!.textContent = 'Email deleted';
    });
    await tree(page, 'open, text changed');
  }

  for (const prevent of [true, false]) {
    await page.setContent(PAGE);
    await page.evaluate((keep) => {
      (window as any).keepDefault = keep;
    }, !prevent);
    await page.evaluate(() => {
      const dialog = document.getElementById('modal') as HTMLDialogElement;
      dialog.append(document.getElementById('s')!);
      dialog.showModal();
      (document.getElementById('s') as any).popoverElement.showPopover();
    });
    const box = await page.evaluate(() => {
      const r = document.getElementById('action')!.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    await page.mouse.click(box.x, box.y);
    await page.focus('#action');
    await page.keyboard.press('Escape');
    console.log(
      `  escape inside a modal dialog, default ${prevent ? 'prevented' : 'not prevented'}: clicks on the action ${await page.evaluate(() => (window as any).actionClicks)}, popover open ${await page.evaluate(
        () =>
          (document.getElementById('s') as any).popoverElement.matches(
            ':popover-open',
          ),
      )}, dialog open ${await page.evaluate(() => (document.getElementById('modal') as HTMLDialogElement).open)}`,
    );
  }

  await browser.close();
}
