// mx-divider as the library's usual shape: a `display: contents` host and a
// shadow `<hr class="host" part="impl">` that is the line. The line is the hr's
// own border, the insets are its margins, and mx-card hands it its inline
// padding as a custom property through `::slotted()`, with no `!important`
// anywhere. Layout in three engines, with and without a page's universal reset;
// then forced colors and Chromium's accessibility tree for the role variants.
import { createRequire } from 'node:module';
const require = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
);
const pw = require('playwright');

// The card's host rule as mx-card has it, with its own `!important` padding
// (RD-53), which is the card's defence and not the divider's.
const CARD = `
:host { display: flow-root; box-sizing: border-box !important;
  padding-inline: var(--md-card-padding-inline, 16px) !important;
  padding-block: var(--md-card-padding-block, 16px) !important;
  position: relative; background: #eee; border-radius: 12px; }
::slotted(x-divider:not(:state(vertical))) {
  --_bleed: var(--md-card-padding-inline, 16px); }`;

// LINE=border: the hr's border is the line and the insets are its margins,
// so the bleed and an inset share one calc(). LINE=background: the bleed is
// the hr's margin and the insets its padding, and the line is its background
// clipped to the content box, so no calc() mixes the two.
const BORDER = `
:host { display: contents; --_start: 0px; --_end: 0px; }
:host(:state(start)) { --_start: 16px; }
:host(:state(middle)) { --_start: 16px; --_end: 16px; }
.host {
  all: unset;
  display: block;
  flex-shrink: 0;
  align-self: stretch;
  justify-self: stretch;
  border-block-start: var(--md-divider-thickness, 1px) solid
    var(--md-divider-color, gray);
  margin-inline: calc(var(--_start) - var(--_bleed, 0px))
    calc(var(--_end) - var(--_bleed, 0px));
}
:host(:state(vertical)) .host {
  border-block-start: none;
  border-inline-start: var(--md-divider-thickness, 1px) solid
    var(--md-divider-color, gray);
  margin-inline: 0;
  margin-block: var(--_start) var(--_end);
}`;
const BACKGROUND = `
:host { display: contents; }
.host {
  all: unset;
  display: block;
  flex-shrink: 0;
  align-self: stretch;
  justify-self: stretch;
  block-size: var(--md-divider-thickness, 1px);
  margin-inline: calc(-1 * var(--_bleed, 0px));
  background: var(--md-divider-color, gray) content-box;
}
:host(:state(start)) .host { padding-inline-start: 16px; }
:host(:state(middle)) .host { padding-inline: 16px; }
:host(:state(vertical)) .host {
  inline-size: var(--md-divider-thickness, 1px);
  block-size: auto;
  margin-inline: 0;
  padding-inline: 0;
}
:host(:state(vertical):state(start)) .host { padding-block-start: 16px; }
:host(:state(vertical):state(middle)) .host { padding-block: 16px; }
@media (forced-colors: active) { .host { background-color: CanvasText; } }`;
const DIVIDER = process.env.LINE === 'background' ? BACKGROUND : BORDER;

const RESET =
  '*, *::before, *::after { margin: 0; padding: 0; border: 0; box-sizing: border-box; }';

async function setup(page) {
  await page.setContent(
    '<style id="reset"></style><style id="page"></style><main id="m" style="inline-size:320px"></main>',
  );
  await page.evaluate(
    ([card, divider]) => {
      const sheet = (css) => {
        const s = new CSSStyleSheet();
        s.replaceSync(css);
        return s;
      };
      const cardSheet = sheet(card),
        dividerSheet = sheet(divider);
      customElements.define(
        'x-card',
        class extends HTMLElement {
          constructor() {
            super();
            const r = this.attachShadow({ mode: 'open' });
            r.adoptedStyleSheets = [cardSheet];
            r.innerHTML = '<slot></slot>';
          }
        },
      );
      customElements.define(
        'x-list',
        class extends HTMLElement {
          constructor() {
            super();
            this.attachInternals().role = 'list';
            const r = this.attachShadow({ mode: 'open' });
            r.adoptedStyleSheets = [
              sheet(':host{display:flex;flex-direction:column}'),
            ];
            r.innerHTML = '<slot></slot>';
          }
        },
      );
      customElements.define(
        'x-item',
        class extends HTMLElement {
          constructor() {
            super();
            this.attachInternals().role = 'listitem';
          }
        },
      );
      // hostRole: the internals' role, or null. hrRole: the hr's role
      // attribute, or null for its native separator. forward: a page's `role`
      // on the host is copied to the hr.
      const define = (name, { hostRole, hrRole, forward }) =>
        customElements.define(
          name,
          class extends HTMLElement {
            static observedAttributes = ['inset', 'orientation', 'role'];
            #i = this.attachInternals();
            #hr;
            constructor() {
              super();
              const r = this.attachShadow({ mode: 'open' });
              r.adoptedStyleSheets = [dividerSheet];
              r.innerHTML = '<hr class="host" part="impl">';
              this.#hr = r.firstElementChild;
              if (hrRole) this.#hr.setAttribute('role', hrRole);
              if (hostRole) this.#i.role = hostRole;
            }
            attributeChangedCallback(name, old, value) {
              if (name === 'role') {
                if (forward) this.#hr.setAttribute('role', value ?? hrRole);
                return;
              }
              if (old) this.#i.states.delete(old);
              if (value) this.#i.states.add(value);
              if (name === 'orientation') {
                this.#i.ariaOrientation = value;
                if (forward) this.#hr.setAttribute('aria-orientation', value);
              }
            }
          },
        );
      define('x-divider', { hostRole: 'none', hrRole: 'none' });
      define('x-divider-nohostrole', { hostRole: null, hrRole: 'none' });
      define('x-divider-native', { hostRole: 'none', hrRole: null });
      define('x-divider-fwd', {
        hostRole: 'none',
        hrRole: 'none',
        forward: true,
      });
    },
    [CARD, DIVIDER],
  );
}

const CASES = [
  [
    'card, full-width',
    '<x-card id="c"><p>A</p><x-divider id="d"></x-divider><p>B</p></x-card>',
  ],
  [
    'card, start',
    '<x-card id="c"><p>A</p><x-divider id="d" inset="start"></x-divider><p>B</p></x-card>',
  ],
  [
    'card, middle',
    '<x-card id="c"><p>A</p><x-divider id="d" inset="middle"></x-divider><p>B</p></x-card>',
  ],
  [
    'card, inline 24px',
    '<x-card id="c" style="--md-card-padding-inline:24px"><p>A</p><x-divider id="d"></x-divider><p>B</p></x-card>',
  ],
  [
    'card, inline 24px, start',
    '<x-card id="c" style="--md-card-padding-inline:24px"><p>A</p><x-divider id="d" inset="start"></x-divider><p>B</p></x-card>',
  ],
  [
    'card, inline 0px, start',
    '<x-card id="c" style="--md-card-padding-inline:0px"><p>A</p><x-divider id="d" inset="start"></x-divider><p>B</p></x-card>',
  ],
  [
    'card, inline 0 (unitless), start',
    '<x-card id="c" style="--md-card-padding-inline:0"><p>A</p><x-divider id="d" inset="start"></x-divider><p>B</p></x-card>',
  ],
  [
    'card rtl, start',
    '<x-card id="c" dir="rtl"><p>A</p><x-divider id="d" inset="start"></x-divider><p>B</p></x-card>',
  ],
  [
    'card, divider in a child div',
    '<x-card id="c"><div><x-divider id="d"></x-divider></div></x-card>',
  ],
  [
    'card, vertical direct child in a page flex row',
    '<x-card id="c" style="display:flex;block-size:48px"><span>A</span><x-divider id="d" orientation="vertical"></x-divider><span>B</span></x-card>',
  ],
  ['div, full-width', '<div id="c"><x-divider id="d"></x-divider></div>'],
  [
    'div, start',
    '<div id="c"><x-divider id="d" inset="start"></x-divider></div>',
  ],
  [
    'div, middle',
    '<div id="c"><x-divider id="d" inset="middle"></x-divider></div>',
  ],
  [
    'div rtl, start',
    '<div id="c" dir="rtl"><x-divider id="d" inset="start"></x-divider></div>',
  ],
  [
    'div, page margin-inline-start 56px on the host',
    '<div id="c"><x-divider id="d" style="margin-inline-start:56px"></x-divider></div>',
  ],
  [
    'div, page ::part(impl) margin-block 8px',
    '<div id="c" style="display:flow-root"><x-divider id="d" class="pm"></x-divider></div>',
  ],
  [
    'div, --md-divider-thickness 4px',
    '<div id="c"><x-divider id="d" style="--md-divider-thickness:4px"></x-divider></div>',
  ],
  [
    'flex row 48px, vertical',
    '<div id="c" style="display:flex;block-size:48px"><span>A</span><x-divider id="d" orientation="vertical"></x-divider><span>B</span></div>',
  ],
  [
    'flex row 48px, vertical middle',
    '<div id="c" style="display:flex;block-size:48px"><span>A</span><x-divider id="d" orientation="vertical" inset="middle"></x-divider><span>B</span></div>',
  ],
  [
    'flex row 48px align-items:center, vertical start',
    '<div id="c" style="display:flex;align-items:center;block-size:48px"><span>A</span><x-divider id="d" orientation="vertical" inset="start"></x-divider><span>B</span></div>',
  ],
  [
    'flex row 100px overflowing, vertical',
    '<div id="c" style="display:flex;inline-size:100px;block-size:48px"><span style="inline-size:80px;flex:none">A</span><x-divider id="d" orientation="vertical"></x-divider><span style="inline-size:80px;flex:none">B</span></div>',
  ],
  [
    'grid justify-items:center, horizontal',
    '<div id="c" style="display:grid;justify-items:center"><x-divider id="d"></x-divider></div>',
  ],
  [
    'flex column align-items:center, horizontal',
    '<div id="c" style="display:flex;flex-direction:column;align-items:center"><x-divider id="d"></x-divider></div>',
  ],
  [
    'list, start',
    '<x-list id="c"><x-item>A</x-item><x-divider id="d" inset="start"></x-divider><x-item>B</x-item></x-list>',
  ],
  [
    'list scrolling 40px, middle',
    '<x-list id="c" style="block-size:40px;overflow:auto"><x-item>A</x-item><x-item>A</x-item><x-divider id="d" inset="middle"></x-divider><x-item>B</x-item><x-item>B</x-item></x-list>',
  ],
];

// The line: the hr's border box, against the container's border box.
async function measure(page, html) {
  return page.evaluate(async (html) => {
    const m = document.getElementById('m');
    m.innerHTML = html;
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    const c = document.getElementById('c').getBoundingClientRect();
    const d = document.getElementById('d');
    const hr = d.shadowRoot.querySelector('.host');
    const B = hr.getBoundingClientRect();
    const cs = getComputedStyle(hr);
    const px = (v) => parseFloat(v) || 0;
    // The painted line: the border box for a border, the content box for a background.
    const bg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)';
    const L = bg
      ? {
          left: B.left + px(cs.paddingLeft),
          right: B.right - px(cs.paddingRight),
          top: B.top + px(cs.paddingTop),
          bottom: B.bottom - px(cs.paddingBottom),
        }
      : B;
    L.width = L.right - L.left;
    L.height = L.bottom - L.top;
    const rtl = getComputedStyle(d).direction === 'rtl';
    const start = rtl ? c.right - L.right : L.left - c.left;
    const end = rtl ? L.left - c.left : c.right - L.right;
    const r2 = (v) => Math.round(v * 10) / 10;
    return `${r2(start)} / ${r2(end)} / ${r2(L.top - c.top)} / ${r2(c.bottom - L.bottom)}; ${r2(L.width)}x${r2(L.height)}`;
  }, html);
}

const AX = [
  ['bare', '<x-divider></x-divider>'],
  ['div', '<div><p>A</p><x-divider></x-divider><p>B</p></div>'],
  ['div, id', '<div><p>A</p><x-divider id="x"></x-divider><p>B</p></div>'],
  [
    'list',
    '<x-list><x-item>A</x-item><x-divider></x-divider><x-item>B</x-item></x-list>',
  ],
  [
    'list, id',
    '<x-list><x-item>A</x-item><x-divider id="x"></x-divider><x-item>B</x-item></x-list>',
  ],
  [
    'list, id, no internals role',
    '<x-list><x-item>A</x-item><x-divider-nohostrole id="x"></x-divider-nohostrole><x-item>B</x-item></x-list>',
  ],
  [
    'list, no internals role',
    '<x-list><x-item>A</x-item><x-divider-nohostrole></x-divider-nohostrole><x-item>B</x-item></x-list>',
  ],
  [
    'list, hr native separator',
    '<x-list><x-item>A</x-item><x-divider-native></x-divider-native><x-item>B</x-item></x-list>',
  ],
  ['card', '<x-card><p>A</p><x-divider></x-divider><p>B</p></x-card>'],
  [
    'flex row, vertical',
    '<div style="display:flex;block-size:48px"><span>A</span><x-divider orientation="vertical"></x-divider><span>B</span></div>',
  ],
  [
    'div, page role=separator on the host',
    '<div><p>A</p><x-divider role="separator"></x-divider><p>B</p></div>',
  ],
  [
    'flex row, page role=separator, vertical',
    '<div style="display:flex;block-size:48px"><span>A</span><x-divider role="separator" orientation="vertical"></x-divider><span>B</span></div>',
  ],
  [
    'div, page role=separator, forwarded to the hr',
    '<div><p>A</p><x-divider-fwd role="separator"></x-divider-fwd><p>B</p></div>',
  ],
  [
    'flex row, page role=separator forwarded, vertical',
    '<div style="display:flex;block-size:48px"><span>A</span><x-divider-fwd role="separator" orientation="vertical"></x-divider-fwd><span>B</span></div>',
  ],
  [
    'div, page aria-label on the host',
    '<div><p>A</p><x-divider aria-label="Section"></x-divider><p>B</p></div>',
  ],
];

const lines = [];
for (const type of ['chromium', 'firefox', 'webkit']) {
  const browser = await pw[type].launch();
  const page = await browser.newPage();
  await setup(page);
  await page.evaluate(() => {
    document.getElementById('page').textContent =
      'x-divider.pm::part(impl) { margin-block: 8px; }';
  });
  lines.push(
    `== ${type} ${browser.version()}: the hr's start / end / top / bottom from the container's border box, px; then its width x height`,
  );
  for (const reset of [false, true]) {
    await page.evaluate(
      (css) => {
        document.getElementById('reset').textContent = css;
      },
      reset ? RESET : '',
    );
    for (const [name, html] of CASES)
      lines.push(
        `${reset ? 'reset ' : ''}${name} | ${await measure(page, html)}`,
      );
  }
  // Forced colors: Chromium and Firefox emulate it.
  if (type !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.evaluate(() => {
      document.getElementById('reset').textContent = '';
      document.getElementById('m').innerHTML =
        '<div id="c"><x-divider id="d" style="--md-divider-color: rgb(1, 2, 3)"></x-divider></div>';
    });
    lines.push(
      await page.evaluate(() => {
        const hr = document
          .getElementById('d')
          .shadowRoot.querySelector('.host');
        const p = document.createElement('p');
        p.style.color = 'CanvasText';
        document.body.append(p);
        const canvasText = getComputedStyle(p).color;
        p.remove();
        const cs = getComputedStyle(hr);
        return `forced colors: border ${cs.borderTopColor} ${cs.borderTopStyle} ${cs.borderTopWidth}, background ${cs.backgroundColor}, CanvasText ${canvasText}`;
      }),
    );
    await page.emulateMedia({ forcedColors: 'none' });
  }
  if (type === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    for (const [name, html] of AX) {
      await page.evaluate((html) => {
        document.getElementById('m').innerHTML = html;
      }, html);
      await page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          ),
      );
      const { nodes } = await cdp.send('Accessibility.getFullAXTree');
      const byId = new Map(nodes.map((n) => [n.nodeId, n]));
      const main = nodes.find((n) => n.role?.value === 'main');
      const walk = (n, acc) => {
        for (const id of n.childIds ?? []) {
          const c = byId.get(id);
          if (!c) continue;
          if (
            !c.ignored &&
            !['StaticText', 'InlineTextBox'].includes(c.role?.value)
          ) {
            const o = c.properties?.find((p) => p.name === 'orientation');
            const nm = c.name?.value;
            acc.push(
              c.role.value +
                (o ? `(${o.value.value})` : '') +
                (nm ? `"${nm}"` : ''),
            );
          }
          walk(c, acc);
        }
        return acc;
      };
      lines.push(
        `accessibility tree, ${name} | ${walk(main, []).join(',') || '(nothing)'}`,
      );
    }
  }
  await page.close();
  await browser.close();
}
console.log(`LINE=${process.env.LINE ?? 'border'}\n` + lines.join('\n'));
