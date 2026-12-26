// Probe for the sheet's layer (#682), after repo:RD-203 property 3 and repo:RD-220: a press beside the sheet reaches the
// page, and a page's pointer-events on the sheet applies to it, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/bottom-sheets-1/probes/layer-press.ts [chromium|firefox|webkit]
//
// Two forms of a <div popover="manual"> around a <dialog> of a shadow tree:
//   window: as wide and as tall as the window, with pointer-events: none, and pointer-events: auto on the dialog, as the
//           side sheets' closing-order.ts has it;
//   empty:  no width and no height, with no pointer-events on it or on the dialog, which is positioned to the window.
// Window 1000x600, the dialog 640x400 at the bottom, centred. Per form, with real mouse input:
//   box:      the open dialog's box;
//   beside:   what a press on a page button beside the standard sheet clicks;
//   inside:   what a press on the standard sheet's content clicks;
//   none:     the same press with pointer-events: none on the host: the page's button behind the sheet, or the content;
//   scrim:    the modal sheet's scrim at a window corner, by the layer's backdrop, and the events of a press on it;
//   closing:  after close(), with the layer still shown and the dialog inert: what a press at its place clicks;
//   overflow: whether the page scrolls sideways or down because of the layer.
import { chromium, firefox, webkit } from 'playwright';

const style = (empty: boolean) => `
:host { display: contents; }
.layer { position: fixed; margin: 0; border: 0; padding: 0; overflow: visible; background: none; color: inherit;
  ${empty ? 'inset: 0 auto auto 0; inline-size: 0; block-size: 0;' : 'inset: 0; width: auto; height: auto; pointer-events: none;'} }
.layer.modal::backdrop { background: rgba(0, 0, 0, 0.32); }
dialog { box-sizing: border-box; position: fixed; inset: auto 0 0; margin: 0 auto; border: 0; padding: 0; inline-size: 640px;
  block-size: 400px; max-inline-size: none; max-block-size: none; background: rgb(0, 0, 255); ${empty ? '' : 'pointer-events: auto;'} }
dialog::backdrop { background: transparent; }
dialog.closing { display: block; }
`;

const html = (empty: boolean) => `<!doctype html><style>
  body { margin: 0; background: rgb(255, 255, 255); height: 600px; position: relative; }
  button { position: absolute; width: 100px; height: 40px; }
  #beside { left: 20px; bottom: 20px; } #behind { left: 450px; bottom: 100px; }
</style><button id="beside">Beside</button><button id="behind">Behind</button>
<x-sheet id="s"><div id="content" style="height: 400px">Content</div></x-sheet>
<script>
customElements.define('x-sheet', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + ${JSON.stringify(style(empty))} + '</style><div class="layer" popover="manual"><dialog><slot></slot></dialog></div>';
    this.layer = root.querySelector('.layer');
    this.dialog = root.querySelector('dialog');
    for (const type of ['cancel', 'close']) this.dialog.addEventListener(type, () => events.push(type));
  }
  open(modal) {
    this.dialog.className = ''; this.dialog.inert = false; this.dialog.close();
    if (this.layer.matches(':popover-open')) this.layer.hidePopover();
    this.layer.classList.toggle('modal', modal);
    this.dialog.setAttribute('closedby', modal ? 'any' : 'none');
    this.layer.showPopover();
    if (modal) this.dialog.showModal(); else this.dialog.show();
  }
  hold() { this.dialog.close(); this.dialog.classList.add('closing'); this.dialog.inert = true; }
});
window.events = [];
document.addEventListener('click', (event) => events.push('click ' + (event.target.id || event.target.localName)));
</script>`;

const only = process.argv[2];

for (const type of [chromium, firefox, webkit]) {
  if (only && type.name() !== only) continue;
  const browser = await type.launch();
  console.log(type.name() + ' ' + browser.version());

  for (const empty of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: 1000, height: 600 },
    });
    page.on('pageerror', (error) => console.log('  page error', error.message));
    await page.setContent(html(empty));
    const press = async (x: number, y: number): Promise<string> => {
      await page.evaluate(() => {
        (window as any).events.length = 0;
      });
      await page.mouse.click(x, y);
      await page.waitForTimeout(50);
      return (
        '[' +
        (await page.evaluate(() => (window as any).events.join(', '))) +
        ']'
      );
    };
    const open = (modal: boolean) =>
      page.evaluate((modal) => {
        (window as any).s.open(modal);
      }, modal);
    const line: string[] = [];
    await open(false);
    line.push(
      'box ' +
        (await page.evaluate(() => {
          const { x, y, width, height } = (
            window as any
          ).s.dialog.getBoundingClientRect();
          return [x, y, width, height].join(' ');
        })),
    );
    line.push('beside ' + (await press(70, 560)));
    line.push('inside ' + (await press(500, 480)));
    await page.evaluate(() => {
      (window as any).s.style.pointerEvents = 'none';
    });
    line.push('none ' + (await press(500, 480)));
    await page.evaluate(() => {
      (window as any).s.style.pointerEvents = '';
    });
    await open(true);
    const shot = (
      await page.screenshot({ clip: { x: 2, y: 2, width: 4, height: 4 } })
    ).toString('base64');
    line.push(
      'scrim ' +
        (await page.evaluate(async (shot) => {
          const image = new Image();
          image.src = 'data:image/png;base64,' + shot;
          await image.decode();
          const context = document.createElement('canvas').getContext('2d')!;
          context.drawImage(image, 0, 0);
          return context.getImageData(1, 1, 1, 1).data.slice(0, 3).join(' ');
        }, shot)) +
        ' ' +
        (await press(70, 100)),
    );
    await open(false);
    await page.evaluate(() => {
      (window as any).s.hold();
    });
    line.push('closing ' + (await press(500, 480)));
    line.push(
      'overflow ' +
        (await page.evaluate(() => {
          const root = document.documentElement;
          return (
            root.scrollWidth > root.clientWidth ||
            root.scrollHeight > root.clientHeight
          );
        })),
    );
    console.log('  ' + (empty ? 'empty' : 'window') + ': ' + line.join('; '));
    await page.close();
  }

  await browser.close();
}
