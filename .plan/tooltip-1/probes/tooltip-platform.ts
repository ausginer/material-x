// Probe for the tooltip plan (#680): the platform features that a tooltip in a shadow tree, anchored to a slotted
// element, needs, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/tooltip-1/probes/tooltip-platform.ts
//
// The page has `x-tip`, whose host is `display: contents` and whose shadow root holds the default slot, for the
// anchor, and `<div popover="manual" class="tip">` with a `tip` slot. The tooltip is 120×24px and the anchor 40×40px.
// The readings:
//   support:   `popover = 'hint'` kept, `interestForElement` on buttons, `ariaDescribedByElements` and
//              `ariaDetailsElements` on elements, `CSS.supports` of `anchor-name`, `position-try-fallbacks` and
//              `position-area`;
//   anchors:   the tooltip's box against the anchor's, with `position-area: top` and an 4px margin, where the anchor
//              name is set by `::slotted(*)` in the shadow root (slotted), by `:host` on a host that has a box (host),
//              or not set, with `showPopover({ source })` naming the slotted anchor (source);
//   flip:      the same with the anchor at the top edge of the window and `position-try-fallbacks: flip-block`;
//   edge:      the same with the anchor at the start edge, x = 0, where a centred tooltip would overflow;
//   tab:       with the tooltip shown, a page button focused, then Tab, Tab, Tab: the elements that take focus;
//   tree:      in Chromium only, the anchor's accessible description and details through CDP, with the
//              tooltip closed, when the anchor's `ariaDescribedByElements` and `ariaDetailsElements` name the slotted
//              text.
import { chromium, firefox, webkit, type Page } from 'playwright';

const PAGE = (mode: string, place: string) => `<style>
  body { margin: 0; }
  #wrap { position: absolute; ${place} }
  #anchor { width: 40px; height: 40px; padding: 0; border: 0; }
</style>
<button id="before">Before</button>
<div id="wrap"><x-tip id="t" class="${mode}"><button id="anchor" aria-label="Settings">S</button><span slot="tip" id="text">Settings tip</span><button slot="tip" id="action">Act</button></x-tip></div>
<button id="after" style="position: absolute; top: 700px">After</button>
<script>
  const css = \`
    :host { display: contents; }
    :host(.host) { display: inline-block; anchor-name: --a; }
    :host(.slotted) ::slotted(:not([slot])) { anchor-name: --a; }
    .tip { margin: 0; padding: 0; border: 0; width: 120px; height: 24px; overflow: hidden;
      position-area: top; margin-block-end: 4px; }
    :host(.slotted) .tip, :host(.host) .tip { position-anchor: --a; }
    :host(.flip) .tip { position-try-fallbacks: flip-block; }\`;
  customElements.define('x-tip', class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).innerHTML =
        '<style>' + css + '</style><slot></slot><div popover="manual" class="tip" part="tip"><slot name="tip"></slot></div>';
    }
    get tip() { return this.shadowRoot.querySelector('.tip'); }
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

const boxes = (page: Page, mode: string) =>
  page.evaluate((mode) => {
    const host = document.getElementById('t') as HTMLElement & {
      tip: HTMLElement;
    };
    const anchor = document.getElementById('anchor')!;
    try {
      if (mode.includes('source')) {
        (host.tip as any).showPopover({ source: anchor });
      } else {
        host.tip.showPopover();
      }
    } catch (error) {
      return `showPopover threw ${(error as Error).name}`;
    }
    const a = anchor.getBoundingClientRect();
    const t = host.tip.getBoundingClientRect();
    const r = (n: number) => Math.round(n * 10) / 10;
    return `anchor x ${r(a.x)} y ${r(a.y)} w ${r(a.width)} h ${r(a.height)}; tip x ${r(t.x)} y ${r(t.y)} w ${r(t.width)} h ${r(t.height)}; tip bottom to anchor top ${r(a.y - t.bottom)}, tip top to anchor bottom ${r(t.y - a.bottom)}, centre offset ${r(t.x + t.width / 2 - (a.x + a.width / 2))}`;
  }, mode);

const PLACES: Record<string, string> = {
  middle: 'top: 300px; left: 300px;',
  'top edge': 'top: 0; left: 300px;',
  'start edge': 'top: 300px; left: 0;',
};

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
  console.log(`${type.name()} ${browser.version()}`);

  await page.setContent(PAGE('slotted', PLACES.middle!));
  console.log(
    '  support:',
    await page.evaluate(() => {
      const div = document.createElement('div');
      div.popover = 'hint' as any;
      return [
        `popover hint ${div.popover === 'hint'}`,
        `interestForElement ${'interestForElement' in HTMLButtonElement.prototype}`,
        `ariaDescribedByElements ${'ariaDescribedByElements' in Element.prototype}`,
        `ariaDetailsElements ${'ariaDetailsElements' in Element.prototype}`,
        `anchor-name ${CSS.supports('anchor-name', '--a')}`,
        `position-area ${CSS.supports('position-area', 'top')}`,
        `position-try-fallbacks ${CSS.supports('position-try-fallbacks', 'flip-block')}`,
      ].join(', ');
    }),
  );

  for (const [place, style] of Object.entries(PLACES)) {
    for (const mode of ['slotted', 'host', 'source']) {
      for (const flip of ['', ' flip']) {
        await page.setContent(PAGE(mode + flip, style));
        console.log(`  ${place}, ${mode}${flip}: ${await boxes(page, mode)}`);
      }
    }
  }

  await page.setContent(PAGE('slotted', PLACES.middle!));
  await page.evaluate(() =>
    (document.getElementById('t') as any).tip.showPopover(),
  );
  await page.focus('#before');
  const order = [];
  for (let i = 0; i < 3; i += 1) {
    await page.keyboard.press(type === webkit ? 'Alt+Tab' : 'Tab');
    order.push(await active(page));
  }
  console.log(`  tab from #before, tooltip shown: ${order.join(', ')}`);

  if (type === chromium) {
    await page.setContent(PAGE('slotted', PLACES.middle!));
    await page.evaluate(() => {
      const anchor = document.getElementById('anchor') as any;
      anchor.ariaDescribedByElements = [document.getElementById('text')];
      anchor.ariaDetailsElements = [document.getElementById('text')];
    });
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    const node = nodes.find(
      (n: any) => n.name?.value === 'Settings' && n.role?.value === 'button',
    );
    const props = Object.fromEntries(
      (node?.properties ?? []).map((p: any) => [
        p.name,
        p.value?.relatedNodes?.length ?? p.value?.value,
      ]),
    );
    console.log(
      `  tree, tooltip closed: button "${node?.name?.value}", description "${node?.description?.value ?? ''}", details ${props.details ?? 'none'}`,
    );
  }

  await browser.close();
}
