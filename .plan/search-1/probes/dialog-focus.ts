// Probe for item 16 of the search plan (reviewer-8 of #542's feature proof): which element `showModal()` focuses in
// a <dialog> in a shadow tree without `autofocus`, when the page slots a focusable element before the field, in
// Playwright's Chromium, Firefox and WebKit.
//
// node .plan/search-1/probes/dialog-focus.ts
//
// slotted: the dialog holds <slot name="lead"> then an <input>, and the page slots a <button> into `lead`.
// shadow:  the dialog holds a <button> of its own tree then an <input>, and nothing is slotted.
// Each with and without `autofocus` on the input. The reading is the focused element, through the shadow root.
import { chromium, firefox, webkit } from 'playwright';

const CASES: Readonly<Record<string, string>> = {
  slotted: '<dialog><slot name="lead"></slot><input id="field"></dialog>',
  'slotted autofocus':
    '<dialog><slot name="lead"></slot><input id="field" autofocus></dialog>',
  shadow: '<dialog><button id="own">Own</button><input id="field"></dialog>',
  'shadow autofocus':
    '<dialog><button id="own">Own</button><input id="field" autofocus></dialog>',
};

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  for (const [name, html] of Object.entries(CASES)) {
    const page = await browser.newPage();
    await page.setContent(`<x-view><button slot="lead" id="slotted">Slotted</button></x-view>
<script>
customElements.define('x-view', class extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }).innerHTML = ${JSON.stringify(html)}; } });
</script>`);
    const focused = await page.evaluate(() => {
      const host = document.querySelector('x-view')!;
      host.shadowRoot!.querySelector('dialog')!.showModal();
      const inner = host.shadowRoot!.activeElement;
      return inner
        ? `shadow #${inner.id}`
        : `document ${document.activeElement?.id ? `#${document.activeElement.id}` : document.activeElement?.localName}`;
    });
    console.log(`  ${name}: ${focused}`);
    await page.close();
  }
  await browser.close();
}
