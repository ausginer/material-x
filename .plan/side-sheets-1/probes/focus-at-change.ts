// Probe for reviewer-1, reviewer-2 and reviewer-3 of the side sheet's feature proof (#937, repo:RD-221), in Playwright's
// Chromium, Firefox and WebKit.
//
// node .plan/side-sheets-1/probes/focus-at-change.ts [chromium|firefox|webkit]
//
// The sheet is a <dialog> in a <div popover="manual">, as in probes/moves-and-focus.ts. The change of variant is the
// production hook's order: the layer, close(), the other method while the dialog is inert, then the focus put back.
//
// focus:  what has focus before the change is put back in three ways. Then a real key is typed, X.
//   host     focus() of the element that the last focusin in the sheet names (the way at 3da7ef3fb)
//   deepest  focus() of the active element, followed through each open shadow root
//   window   the same, but for an iframe, whose contentWindow gets focus()
//   document the same as deepest, but followed from the document, and not from the sheet's own tree outwards
//   Whether focus is in the sheet is :focus-within for host, and otherwise the active element's ancestors in the flat tree.
//   Cases: the second input of a shadow tree with and without delegatesFocus, one two trees deep, one in a closed tree,
//   a field in an iframe of the same origin and of another one, focused by a click.
// events: the focusin events that reach the dialog when a click focuses a field in an iframe.
// tree:   the sheet in the open or closed shadow tree of a page's element, with x-field in it, or with x-field in the
//         page and a slot that forwards it. The field's caret is at 3.
// scroll: the sheet's own scroller, focused by Tab, put back by focus() alone, and with a tabindex="-1" that it has for
//         the call only. Then PageDown, and whether Tab still stops at the scroller afterwards.
// dialog: a modal dialog of the page, open over a standard sheet whose field has the caret at 3. The change to modal is
//         made while it is open, or in its close event. What a click at its button's place hits, and the field after it.
import { chromium, firefox, webkit, type Page } from 'playwright';

const engines = { chromium, firefox, webkit };
const names = process.argv.slice(2) as Array<keyof typeof engines>;

const css = `:host { display: contents; }
.layer { inset: 0 auto auto 0; margin: 0; border: 0; padding: 0; width: 0; height: 0; overflow: visible; background: none; }
.layer:not(:popover-open) { display: contents; }
.layer::backdrop { background: rgb(0 0 0 / 0.32); }
dialog { box-sizing: border-box; margin: 0; border: 0; padding: 0; max-width: none; max-height: none; color: inherit; background: #cde; }
dialog::backdrop { background: none; }
dialog[open] { display: flex; flex-direction: column; overflow: clip; }
.layer:not(:popover-open) > dialog { position: relative; inset: auto; height: auto; width: 256px; flex: none; }
.layer:popover-open > dialog { position: fixed; inset: 0 0 0 auto; width: 256px; height: 100%; }
.scroller { flex: 1; min-height: 0; overflow: auto; }`;

const html = (
  content: string,
) => `<!doctype html><style>body { margin: 0; } .row { display: flex; height: 400px; } main { flex: 1; min-width: 0; } iframe { width: 200px; height: 60px; border: 0; } #confirm { width: 900px; height: 300px; margin: auto; border: 0; padding: 0; } #yes { width: 900px; height: 300px; }</style>
<div class="row"><main><button id="opener">Open</button></main><x-sheet id="s"><button slot="close" id="close">x</button>${content}</x-sheet></div>
<dialog id="confirm"><button id="yes">Yes</button></dialog>
<script>
const two = '<input id="a" value="abcdef"><input id="b" value="abcdef">';
const define = (name, init, inner) => customElements.define(name, class extends HTMLElement {
  constructor() { super(); this.inner = this.attachShadow(init); this.inner.innerHTML = inner; }
});
define('x-plain', { mode: 'open' }, two);
define('x-delegating', { mode: 'open', delegatesFocus: true }, two);
define('x-field', { mode: 'open', delegatesFocus: true }, '<input id="b" value="abcdef">');
define('x-nested', { mode: 'open' }, '<x-plain></x-plain>');
define('x-closed', { mode: 'closed' }, two);
for (const mode of ['open', 'closed']) {
  define('x-around-' + mode, { mode }, '<x-sheet><x-field></x-field></x-sheet>');
  define('x-forwards-' + mode, { mode }, '<x-sheet><slot></slot></x-sheet>');
}
customElements.define('x-sheet', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + ${JSON.stringify(css)} + '</style><div class="layer" popover="manual"><dialog><slot name="close"></slot><div class="scroller" id="scroller"><slot></slot></div></dialog></div>';
    this.layer = root.querySelector('.layer');
    this.dialog = root.querySelector('dialog');
    this.scroller = root.querySelector('.scroller');
    this.log = [];
    this.dialog.addEventListener('focusin', ({ target }) => { this.focused = target; this.log.push(target.id || target.localName); }, true);
  }
  open(modal) { if (modal) { this.layer.showPopover(); this.dialog.showModal(); } else this.dialog.show(); }
  change(modal, way) {
    // From the document, or from the innermost tree around the sheet that has an active element.
    let scope = way === 'document' ? document : this.getRootNode();
    while (!scope.activeElement && scope.host) scope = scope.host.getRootNode();
    let deepest = scope.activeElement;
    while (deepest.shadowRoot && deepest.shadowRoot.activeElement) deepest = deepest.shadowRoot.activeElement;
    let had = this.dialog.matches(':focus-within');
    if (way !== 'host') for (let node = deepest; node && !had; node = node.assignedSlot || node.parentNode || node.host) had = node === this.dialog;
    if (modal) this.layer.showPopover();
    this.dialog.close();
    if (!modal) this.layer.hidePopover();
    this.dialog.inert = true;
    if (modal) this.dialog.showModal(); else this.dialog.show();
    this.dialog.inert = false;
    if (!had) return;
    if (way === 'host') this.focused.focus({ preventScroll: true });
    else if (way === 'window' && deepest.contentWindow) deepest.contentWindow.focus();
    else if (way === 'tabindex') { deepest.tabIndex = -1; deepest.focus({ preventScroll: true }); deepest.removeAttribute('tabindex'); }
    else deepest.focus({ preventScroll: true });
  }
});
window.s = document.getElementById('s');
window.active = () => {
  let element = document.activeElement;
  while (element.shadowRoot && element.shadowRoot.activeElement) element = element.shadowRoot.activeElement;
  return element.id || element.localName;
};
</script>`;

const FRAME =
  '<!doctype html><body style="margin:0"><input id="x" value="abcdef" style="width:150px;height:30px">';

async function load(page: Page, content: string): Promise<void> {
  await page.unrouteAll();
  await page.route('**/*', async (route) => {
    const { pathname } = new URL(route.request().url());
    await route.fulfill({
      contentType: 'text/html',
      body: pathname === '/frame' ? FRAME : html(content),
    });
  });
  await page.goto('http://page.test/');
  await page.focus('#opener');
}

for (const name of names.length > 0
  ? names
  : (Object.keys(engines) as Array<keyof typeof engines>)) {
  const browser = await engines[name].launch();
  const page = await browser.newPage({
    viewport: { width: 1000, height: 640 },
  });
  page.on('pageerror', (error) => console.log('  page error', error.message));
  console.log(name, browser.version());

  for (const tag of [
    'x-field',
    'x-plain',
    'x-delegating',
    'x-nested',
    'x-closed',
  ]) {
    for (const way of ['host', 'deepest']) {
      const reads: string[] = [];
      for (const modal of [true, false]) {
        await load(page, '<div><' + tag + ' id="e"></' + tag + '></div>');
        await page.evaluate((modal) => {
          const { s } = window as any;
          s.open(!modal);
          let root = (document.getElementById('e') as any).inner;
          if (root.querySelector('x-plain'))
            root = root.querySelector('x-plain').inner;
          (window as any).b = root.querySelector('#b');
          (window as any).root = root;
          (window as any).b.focus();
          (window as any).b.setSelectionRange(3, 3);
        }, modal);
        await page.evaluate(
          ([modal, way]) => (window as any).s.change(modal, way),
          [modal, way] as const,
        );
        await page.waitForTimeout(50);
        await page.keyboard.press('X');
        reads.push(
          await page.evaluate(() => {
            const { root, b } = window as any;
            return (
              'focus ' +
              (root.activeElement?.id ?? 'not in it') +
              ', b ' +
              b.value
            );
          }),
        );
      }
      console.log(
        '  focus ' +
          tag +
          ', ' +
          way +
          ': to modal ' +
          reads[0] +
          '; to standard ' +
          reads[1],
      );
    }
  }

  for (const [origin, src] of [
    ['same origin', '/frame'],
    ['other origin', 'http://other.test/frame'],
  ]) {
    for (const way of ['host', 'deepest', 'window']) {
      const reads: string[] = [];
      let events = '';
      for (const modal of [true, false]) {
        await load(
          page,
          '<div><iframe id="f" src="' + src + '"></iframe></div>',
        );
        const frame = page
          .frames()
          .find((one) => one.url().endsWith('/frame'))!;
        await frame.waitForSelector('#x', { state: 'attached' });
        await page.evaluate((modal) => {
          const { s } = window as any;
          s.open(!modal);
          s.log.length = 0;
        }, modal);
        const box = (await page.locator('#f').boundingBox())!;
        await page.mouse.click(box.x + 100, box.y + 15);
        await frame.evaluate(() =>
          (document.getElementById('x') as HTMLInputElement).setSelectionRange(
            3,
            3,
          ),
        );
        events = await page.evaluate(
          () =>
            '[' +
            (window as any).s.log +
            '], active ' +
            (window as any).active() +
            ', :focus-within ' +
            (window as any).s.dialog.matches(':focus-within'),
        );
        await page.evaluate(
          ([modal, way]) => (window as any).s.change(modal, way),
          [modal, way] as const,
        );
        await page.waitForTimeout(100);
        const inner = await frame.evaluate(
          () =>
            (document.activeElement!.id || document.activeElement!.localName) +
            ' ' +
            document.hasFocus(),
        );
        await page.keyboard.press('X');
        await page.waitForTimeout(50);
        reads.push(
          'focus ' +
            (await page.evaluate(() => (window as any).active())) +
            ' > ' +
            inner +
            ', x ' +
            (await frame.evaluate(
              () => (document.getElementById('x') as HTMLInputElement).value,
            )),
        );
      }
      if (way === 'host')
        console.log(
          '  events iframe, ' + origin + ', focused by a click: ' + events,
        );
      console.log(
        '  focus iframe, ' +
          origin +
          ', ' +
          way +
          ': to modal ' +
          reads[0] +
          '; to standard ' +
          reads[1],
      );
    }
  }

  for (const tag of [
    'x-around-open',
    'x-around-closed',
    'x-forwards-open',
    'x-forwards-closed',
  ]) {
    for (const way of ['host', 'document', 'deepest']) {
      const reads: string[] = [];
      for (const modal of [true, false]) {
        await load(page, '');
        reads.push(
          await page.evaluate(
            ([tag, modal, way]) => {
              const outer = document.createElement(tag) as any;
              document.querySelector('.row')!.append(outer);
              let field = outer.inner.querySelector('x-field');
              if (!field) {
                field = document.createElement('x-field');
                outer.append(field);
              }
              const sheet = outer.inner.querySelector('x-sheet');
              const b = field.inner.querySelector('#b');
              document.getElementById('opener')!.focus();
              sheet.open(!modal);
              b.focus();
              b.setSelectionRange(3, 3);
              let thrown = '';
              try {
                sheet.change(modal, way);
              } catch (error) {
                thrown = ', ' + String(error);
              }
              return (
                (field.inner.activeElement === b ? 'kept' : 'lost') +
                ' at ' +
                b.selectionStart +
                ' to ' +
                b.selectionEnd +
                thrown
              );
            },
            [tag, modal, way] as const,
          ),
        );
      }
      console.log(
        '  tree ' +
          tag +
          ', ' +
          way +
          ': to modal ' +
          reads[0] +
          '; to standard ' +
          reads[1],
      );
    }
  }

  for (const way of ['deepest', 'tabindex']) {
    const reads: string[] = [];
    for (const modal of [true, false]) {
      await load(page, '<div style="height:2000px">Text</div>');
      await page.evaluate((modal) => (window as any).s.open(!modal), modal);
      await page.focus('#close');
      await page.keyboard.press('Tab');
      const before = await page.evaluate(() => (window as any).active());
      await page.evaluate(
        ([modal, way]) => (window as any).s.change(modal, way),
        [modal, way] as const,
      );
      await page.waitForTimeout(50);
      const after = await page.evaluate(() => (window as any).active());
      await page.keyboard.press('PageDown');
      await page.waitForTimeout(400);
      const top = await page.evaluate(
        () => (window as any).s.scroller.scrollTop > 0,
      );
      await page.focus('#close');
      await page.keyboard.press('Tab');
      reads.push(
        before +
          ' > ' +
          after +
          ', PageDown scrolls ' +
          top +
          ', Tab again ' +
          (await page.evaluate(() => (window as any).active())),
      );
    }
    console.log(
      '  scroll ' +
        way +
        ': to modal ' +
        reads[0] +
        '; to standard ' +
        reads[1],
    );
  }

  for (const when of ['while open', 'in its close']) {
    await load(page, '<div><x-field id="e"></x-field></div>');
    await page.evaluate((when) => {
      const { s } = window as any;
      const confirm = document.getElementById('confirm') as HTMLDialogElement;
      s.open(false);
      const b = (document.getElementById('e') as any).inner.querySelector('#b');
      b.focus();
      b.setSelectionRange(3, 3);
      confirm.showModal();
      document
        .getElementById('yes')!
        .addEventListener('click', () => confirm.close());
      if (when === 'while open') s.change(true, 'deepest');
      else confirm.addEventListener('close', () => s.change(true, 'deepest'));
    }, when);
    await page.waitForTimeout(50);
    const hit = await page.evaluate(
      () => document.elementFromPoint(850, 320)!.id,
    );
    await page.mouse.click(850, 320);
    await page.waitForTimeout(100);
    await page.keyboard.press('X');
    console.log(
      '  dialog, change ' +
        when +
        ': the click hits ' +
        hit +
        ', ' +
        (await page.evaluate(() => {
          const { s, active } = window as any;
          return (
            'dialog open ' +
            (document.getElementById('confirm') as HTMLDialogElement).open +
            ', sheet modal ' +
            s.dialog.matches(':modal') +
            ', focus ' +
            active() +
            ', b ' +
            (document.getElementById('e') as any).inner.querySelector('#b')
              .value
          );
        })),
    );
  }

  await browser.close();
}
