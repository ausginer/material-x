// Probe for #1045: what moveBefore() leaves of an open <dialog> in a <div popover="manual">, the layer of repo:RD-159
// property 6, which mx-dialog gets with #944. In Playwright's Chromium and Firefox; WebKit 27.2 has no moveBefore().
//
// node .plan/dialog-moved-1/probes/layer-moved.ts [chromium|firefox|webkit]
//
// An element with the two in its shadow tree is opened as a modal dialog or as a standard one, and moved by moveBefore()
// or by append(). Read in disconnectedCallback, and again 100 ms later: whether the layer is shown, the dialog is open and
// it is modal.
import { chromium, firefox, webkit } from 'playwright';

const engines = { chromium, firefox, webkit };
const names = process.argv.slice(2) as Array<keyof typeof engines>;

for (const name of names.length > 0
  ? names
  : (Object.keys(engines) as Array<keyof typeof engines>)) {
  const browser = await engines[name].launch();
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><div id="from"></div><div id="to"></div><script>
customElements.define('x-layer', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<div popover="manual"><dialog><slot></slot></dialog></div>';
    this.layer = root.querySelector('div');
    this.dialog = root.querySelector('dialog');
  }
  read() {
    return (this.layer.matches(':popover-open') ? 'layer shown' : 'layer hidden') +
      (this.dialog.open ? ', open' : ', closed') + (this.dialog.matches(':modal') ? ', modal' : ', not modal');
  }
  disconnectedCallback() { this.at = this.read(); }
});
</script>`);
  console.log(name, browser.version());

  for (const modal of [true, false]) {
    for (const move of ['append', 'moveBefore']) {
      const read = await page.evaluate(
        async ([modal, move]) => {
          const to = document.querySelector('#to') as any;
          if (!(move in to)) return 'no moveBefore()';
          const host = document.createElement('x-layer') as any;
          document.querySelector('#from')!.append(host);
          host.layer.showPopover();
          if (modal) host.dialog.showModal();
          else host.dialog.show();
          to[move](host, ...(move === 'append' ? [] : [null]));
          await new Promise((resolve) => setTimeout(resolve, 100));
          const result = `at the disconnection: ${host.at}; later: ${host.read()}`;
          to.replaceChildren();
          return result;
        },
        [modal, move] as const,
      );
      console.log(`  ${modal ? 'modal' : 'standard'}, ${move}(): ${read}`);
    }
  }

  await browser.close();
}
