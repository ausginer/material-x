// What the user agent's `[popover]` style changes on a lifted element, and what
// drag's lift writes against it, for repo:#373.
//
// The lift is reproduced: the probe writes what `packages/drag/src/lift.ts`
// writes before `showPopover` (its `UA_PROPS` copies, `transition: none` and its
// geometry), then promotes the element with `popover = 'manual'` and
// `showPopover()`. Two variants of the lift are read against it:
//   copy-all  - today's lift: every UA_PROPS value copied inline.
//   diff      - the lift copies inline only the properties whose computed value
//               promotion changed, read after `showPopover`.
// and for transitions:
//   none      - today's `transition: none`.
//   filtered  - the visual's own transition list, less each entry that covers a
//               property the lift writes (`all` included).
//
// The plain div has no author style; its parent sets `color`, which it
// inherits. x-item stands for a static `mx-list-item`: its `:host` sets `display`,
// `box-sizing`, `background` and `color` from custom properties, and a
// registered `--_level` with a transition. x-list stands for
// `mx-sortable-list`: a `::slotted(.drag)` rule sets the custom properties of
// the lifted item's reorder colors and raises `--_level`, as the reorder tokens
// do. Run from the repository root: node <this file>.
import { createRequire } from 'node:module';
const require = createRequire(
  new URL('../../../../material-x/package.json', import.meta.url),
);
const pw = require('playwright');

const UA_PROPS = [
  'padding-top',
  'border-top-width',
  'border-top-style',
  'border-top-color',
  'overflow-x',
  'overflow-y',
  'color',
  'background-color',
];

const SHEETS = {
  'x-item': `
    :host {
      --_container-color: rgb(1, 1, 1);
      --_label-text-color: rgb(2, 2, 2);
      --_level: 0;
      display: flex;
      box-sizing: border-box;
      min-block-size: 40px;
      background: var(--_container-color);
      color: var(--_label-text-color);
      transition: --_level 1s linear, transform 1s linear;
    }`,
  'x-list': `
    ::slotted(.drag) {
      --_container-color: rgb(9, 9, 9);
      --_label-text-color: rgb(8, 8, 8);
      --_level: 3;
    }`,
};

// The lift's own written longhands, and the shorthands and `all` that cover them.
const LIFT_WRITES = new Set([
  'all',
  'position',
  'inset',
  'top',
  'right',
  'bottom',
  'left',
  'width',
  'height',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'zoom',
  'box-sizing',
  'transform',
  'transform-origin',
  'translate',
  'rotate',
  'scale',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border',
  'border-width',
  'border-style',
  'border-color',
  'overflow',
  'overflow-x',
  'overflow-y',
  'color',
  'background-color',
  'background',
]);

async function run(page, { target, copy, transition }) {
  return page.evaluate(
    ({ UA_PROPS, LIFT_WRITES, target, copy, transition }) => {
      const writes = new Set(LIFT_WRITES);
      const el = document.getElementById(target);
      const style = getComputedStyle(el);
      const before = Object.fromEntries(
        UA_PROPS.map((p) => [p, style.getPropertyValue(p)]),
      );
      const own = {
        property: style.transitionProperty.split(', '),
        duration: style.transitionDuration.split(', '),
        timing: style.transitionTimingFunction.split(', '),
      };

      if (copy === 'copy-all') {
        for (const p of UA_PROPS) el.style.setProperty(p, before[p]);
      }
      if (transition === 'none') {
        el.style.transition = 'none';
      } else {
        const keep = own.property
          .map((p, i) => [
            p,
            own.duration[i % own.duration.length],
            own.timing[i % own.timing.length],
          ])
          .filter(([p]) => !writes.has(p));
        el.style.transition = keep.length
          ? keep.map((entry) => entry.join(' ')).join(', ')
          : 'none';
      }
      el.style.boxSizing = 'border-box';
      el.style.margin = '0';
      el.style.position = 'fixed';
      el.style.inset = 'auto';
      el.style.top = '0';
      el.style.left = '0';
      el.style.width = '200px';
      el.style.height = '40px';
      el.style.transform = 'matrix(1, 0, 0, 1, 10, 10)';
      el.popover = 'manual';
      el.showPopover();

      const after = Object.fromEntries(
        UA_PROPS.map((p) => [p, style.getPropertyValue(p)]),
      );
      const changed = UA_PROPS.filter((p) => after[p] !== before[p]);
      if (copy === 'diff') {
        for (const p of changed) el.style.setProperty(p, before[p]);
      }
      const rendered = UA_PROPS.filter(
        (p) => style.getPropertyValue(p) !== before[p],
      );

      // As useSortable's onStart: style computed in the top layer, then the
      // drag state, then a sample's transform.
      style.getPropertyValue('--_level');
      el.classList.add('drag');
      el.style.transform = 'translate(0px, 30px) matrix(1, 0, 0, 1, 10, 10)';
      const animated = el
        .getAnimations()
        .map((a) => a.transitionProperty ?? a.constructor.name)
        .sort();

      return {
        changed: changed.map((p) => `${p}: ${before[p]} -> ${after[p]}`),
        inline: UA_PROPS.filter((p) => el.style.getPropertyValue(p)),
        differsFromBefore: rendered,
        dragColors: `${style.backgroundColor} / ${style.color}`,
        transitions: animated,
      };
    },
    { UA_PROPS, LIFT_WRITES: [...LIFT_WRITES], target, copy, transition },
  );
}

const out = [];
for (const type of ['chromium', 'firefox', 'webkit']) {
  const browser = await pw[type].launch();
  out.push(`== ${type} ${browser.version()}`);
  for (const target of ['div', 'item']) {
    for (const copy of ['copy-all', 'diff']) {
      for (const transition of ['none', 'filtered']) {
        const page = await browser.newPage();
        await page.setContent(
          '<x-list style="color: rgb(5, 5, 5)"><div id="div">plain</div><x-item id="item">item</x-item></x-list>',
        );
        await page.evaluate((SHEETS) => {
          CSS.registerProperty({
            name: '--_level',
            syntax: '<number>',
            inherits: true,
            initialValue: '0',
          });
          for (const [tag, css] of Object.entries(SHEETS)) {
            const sheet = new CSSStyleSheet();
            sheet.replaceSync(css);
            customElements.define(
              tag,
              class extends HTMLElement {
                constructor() {
                  super();
                  const root = this.attachShadow({ mode: 'open' });
                  root.adoptedStyleSheets = [sheet];
                  root.innerHTML = '<slot></slot>';
                }
              },
            );
          }
        }, SHEETS);
        const r = await run(page, { target, copy, transition });
        out.push(`${target} | ${copy} | ${transition}`);
        if (copy === 'diff' && transition === 'none') {
          out.push(
            `   promotion changes, without the lift's copies: ${r.changed.join('; ') || 'nothing'}`,
          );
        }
        out.push(`   inline UA_PROPS: ${r.inline.join(', ') || 'none'}`);
        out.push(
          `   rendered differs from before the lift: ${r.differsFromBefore.join(', ') || 'none'}`,
        );
        out.push(
          `   colors after the drag state (want 9 / 8 for item): ${r.dragColors}`,
        );
        out.push(
          `   running transitions: ${r.transitions.join(', ') || 'none'}`,
        );
        await page.close();
      }
    }
  }
  await browser.close();
}
console.log(out.join('\n'));
