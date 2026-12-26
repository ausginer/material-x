// Probe for the sheet (#682, repo:RD-197 property 12): what moveBefore() does to an open <dialog> that slides in by
// @starting-style, in Playwright's Chromium and Firefox; WebKit 27.2 has no moveBefore().
//
// node .plan/bottom-sheets-1/probes/move-before.ts [chromium|firefox|webkit]
//
// The dialog is 200px tall at the window's bottom, and slides from below it in 400 ms, linear. No code acts on the move.
//   page:   a <dialog> of the document, opened by showModal() or show();
//   shadow: the same in a shadow tree;
//   layer:  the same in a <div popover="manual"> of a shadow tree, shown before it.
//   new:    the layer, moved into a parent that the same task has added, which the browser hasn't styled yet.
// Read after the opening has ended and the element, or the dialog itself, was moved: whether the dialog is open and modal
// and the layer is shown, the animations that run, how far below its place the dialog is drawn (0 is its place), at once
// and 600 ms later. closing: the layer's dialog, moved 100 ms after its close(), with the layer still shown.
import { chromium, firefox, webkit } from 'playwright';

const engines = { chromium, firefox, webkit };
const names = process.argv.slice(2) as Array<keyof typeof engines>;
const css = `dialog { position: fixed; inset: auto 0 0; display: block; box-sizing: border-box; margin: 0; border: 0; padding: 0;
  width: 100%; max-width: none; height: 200px; translate: 0 100%; transition: translate 400ms linear; }
dialog[open] { translate: 0 0; }
@starting-style { dialog[open] { translate: 0 100%; } }
[popover] { inset: 0 auto auto 0; margin: 0; border: 0; padding: 0; width: 0; height: 0; overflow: visible; }`;

for (const name of names.length > 0
  ? names
  : (Object.keys(engines) as Array<keyof typeof engines>)) {
  const browser = await engines[name].launch();
  const page = await browser.newPage();
  await page.setContent(
    `<!doctype html><style>${css}</style><div id="from"></div><div id="to"></div>`,
  );
  console.log(name, browser.version());

  for (const kind of ['page', 'shadow', 'layer', 'new', 'closing']) {
    for (const modal of [true, false]) {
      const read = await page.evaluate(
        async ([kind, modal, css]) => {
          const to = document.querySelector('#to') as any;
          if (!('moveBefore' in to)) return 'no moveBefore()';
          const wait = (ms: number) =>
            new Promise((resolve) => setTimeout(resolve, ms));
          const host = document.createElement('div');
          document.querySelector('#from')!.append(host);
          let root: Element | ShadowRoot = host;
          if (kind !== 'page') {
            root = host.attachShadow({ mode: 'open' });
            root.innerHTML = `<style>${css}</style>`;
          }
          let layer: HTMLElement | null = null;
          if (kind === 'layer' || kind === 'new' || kind === 'closing') {
            layer = document.createElement('div');
            layer.popover = 'manual';
            root.append(layer);
            layer.showPopover();
          }
          const dialog = document.createElement('dialog');
          (layer ?? root).append(dialog);
          if (modal) dialog.showModal();
          else dialog.show();
          await wait(600);
          if (kind === 'closing') {
            dialog.close();
            await wait(100);
          }
          const state = () => {
            const at =
              1 - (innerHeight - dialog.getBoundingClientRect().top) / 200;
            return `${dialog.open ? 'open' : 'closed'}${dialog.matches(':modal') ? ', modal' : ''}${layer ? `, layer ${layer.matches(':popover-open') ? 'shown' : 'hidden'}` : ''}, ${dialog.getAnimations().length} running, at ${at.toFixed(2)}`;
          };
          const before = state();
          if (kind === 'new') {
            const parent = document.createElement('div') as any;
            to.append(parent);
            parent.moveBefore(host, null);
          } else {
            to.moveBefore(host, null);
          }
          const after = state();
          await wait(600);
          const later = state();
          to.replaceChildren();
          return `before: ${before}; after: ${after}; later: ${later}`;
        },
        [kind, modal, css] as const,
      );
      console.log(`  ${kind}, ${modal ? 'modal' : 'standard'}: ${read}`);
    }
  }

  await browser.close();
}
