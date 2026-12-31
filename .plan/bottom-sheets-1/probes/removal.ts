// Probe for the sheet (#682): what a removal from the document does to an open sheet, and what the last step of
// `focusDialog` does beside a drag handle, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/bottom-sheets-1/probes/removal.ts [chromium|firefox|webkit]
//
// Two elements with a <dialog> in their shadow tree:
//   plain: the dialog alone, with nothing done on a removal, as mx-dialog has it;
//   layer: the dialog in a <div popover="manual">, closed when the host is disconnected, as useDialogLayer has it.
// Per element and per variant, opened from a focused button of the page:
//   removed:  host.remove() with focus in the sheet: the dialog's open, the events at the dialog, the page's focus;
//   closed:   the same with dialog.close() just before it;
//   outside:  the same with focus on another button of the page (standard only);
//   moved:    host.remove() and append() in one task: open, :modal, the events, the page's focus;
//   before:   moveBefore() to another parent, where the engine has it: the same.
// handle: a dialog with a button of the shadow tree before the slot, and a slotted paragraph: what has focus after the
//   opening, without and with a dialog.focus() after it.
import { chromium, firefox, webkit } from 'playwright';

const html = `<!doctype html><button id="opener">Open</button><button id="other">Other</button><div id="place"></div>
<script>
const define = (name, inner, closes) => customElements.define(name, class extends HTMLElement {
  events = [];
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = inner;
    this.layer = root.querySelector('div');
    this.dialog = root.querySelector('dialog');
    for (const type of ['cancel', 'close']) this.dialog.addEventListener(type, () => this.events.push(type));
  }
  open(modal) { this.layer?.showPopover(); if (modal) this.dialog.showModal(); else this.dialog.show(); }
  disconnectedCallback() {
    if (!closes) return;
    this.dialog.close();
    if (this.layer.matches(':popover-open')) this.layer.hidePopover();
  }
});
define('x-plain', '<dialog><slot></slot></dialog>', false);
define('x-layer', '<div popover="manual"><dialog><slot></slot></dialog></div>', true);
define('x-handle', '<dialog><button>Handle</button><slot></slot></dialog>', false);
</script>`;

type Host = HTMLElement & {
  events: string[];
  dialog: HTMLDialogElement;
  open: (modal: boolean) => void;
};

const engines = { chromium, firefox, webkit };
const names = process.argv.slice(2) as Array<keyof typeof engines>;

for (const name of names.length > 0
  ? names
  : (Object.keys(engines) as Array<keyof typeof engines>)) {
  const browser = await engines[name].launch();
  const page = await browser.newPage();
  await page.setContent(html);
  console.log(name, browser.version());

  for (const tag of ['x-plain', 'x-layer']) {
    for (const modal of [true, false]) {
      const read = await page.evaluate(
        async ([tag, modal]) => {
          const id = (query: string) =>
            document.querySelector<HTMLElement>(query)!;
          const run = async (outside: boolean, act: (host: Host) => void) => {
            const host = document.createElement(tag) as Host;
            const input = document.createElement('input');
            host.append(input);
            document.body.append(host);
            id('#opener').focus();
            host.open(modal);
            (outside ? id('#other') : input).focus();
            act(host);
            const { open } = host.dialog;
            const isModal = host.dialog.matches(':modal');
            await new Promise((resolve) => setTimeout(resolve, 100));
            const active = document.activeElement!;
            const result = `open ${open} modal ${isModal} events [${host.events.join(', ')}] focus ${active.id || active.localName}`;
            host.remove();
            return result;
          };
          const lines = [
            'removed: ' + (await run(false, (host) => host.remove())),
          ];
          lines.push(
            'closed: ' +
              (await run(false, (host) => {
                host.dialog.close();
                host.remove();
              })),
          );
          if (!modal)
            lines.push(
              'outside: ' + (await run(true, (host) => host.remove())),
            );
          lines.push(
            'moved: ' +
              (await run(false, (host) => {
                host.remove();
                document.body.append(host);
              })),
          );
          if ('moveBefore' in Element.prototype) {
            lines.push(
              'before: ' +
                (await run(false, (host) =>
                  (id('#place') as any).moveBefore(host, null),
                )),
            );
          }
          return lines;
        },
        [tag, modal] as const,
      );

      for (const line of read) {
        console.log(`  ${tag} ${modal ? 'modal' : 'standard'} ${line}`);
      }
    }
  }

  for (const modal of [true, false]) {
    const read = await page.evaluate((modal) => {
      const host = document.createElement('x-handle') as Host;
      host.innerHTML = '<p>Content</p>';
      document.body.append(host);
      const active = () =>
        host.shadowRoot!.activeElement?.localName ??
        document.activeElement!.localName;
      host.open(modal);
      const native = active();
      host.dialog.focus();
      const after = active();
      host.dialog.close();
      host.remove();
      return `without ${native}, with ${after}`;
    }, modal);
    console.log(`  handle ${modal ? 'modal' : 'standard'}: ${read}`);
  }

  await browser.close();
}
