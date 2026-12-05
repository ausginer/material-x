// Readings for the interactive card's plan: what `inert` and `aria-hidden` on
// a live instance inside a card that is one link or one button do to the tab
// order, a click, the hover, and (Chromium only) the card's accessible name.
//
// The element is a stand-in of the planned structure, not material-x code: a
// shadow root that delegates focus, holding one native `<a>` or `<button>`
// with the default slot, and a host that is `display: contents`.
//
// Run from packages/material-x (for its `playwright`):
//   node ../../.plan/interactive-card-1/probes/inert-content.mjs
import { createRequire } from 'node:module';

const require = createRequire(`${process.cwd()}/package.json`);
const playwright = require('playwright');

const page = String.raw`<!doctype html>
<style>
  body { margin: 0; font: 16px sans-serif }
  .grid { display: grid; grid-template-columns: repeat(3, 200px); gap: 8px; padding: 20px }
</style>
<div class="grid" id="grid"></div>
<script>
  for (const [tag, native] of [['probe-link-card', 'a'], ['probe-button-card', 'button']]) {
    customElements.define(tag, class extends HTMLElement {
      constructor() {
        super();
        const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
        root.innerHTML = '<style>:host { display: contents } .host { all: unset; display: flow-root; box-sizing: border-box; padding: 16px; border-radius: 12px; background: #ddd; cursor: pointer } .host:focus-visible { outline: 3px solid green; outline-offset: 2px }</style>'
          + (native === 'a' ? '<a class="host" part="impl"><slot></slot></a>' : '<button type="button" class="host" part="impl"><slot></slot></button>');
        this.target = root.querySelector('.host');
        if (native === 'a') this.target.href = this.getAttribute('href') ?? '';
      }
    });
  }
  const cases = [
    ['plain', ''],
    ['inert', 'inert'],
    ['aria-hidden', 'aria-hidden="true"'],
  ];
  const grid = document.querySelector('#grid');
  let html = '<button id="before">before</button><span></span><span></span>';
  for (const [tag, native] of [['probe-link-card', 'a'], ['probe-button-card', 'button']]) {
    for (const [name, attr] of cases) {
      const id = native + '-' + name;
      html += '<' + tag + ' id="' + id + '"' + (native === 'a' ? ' href="#' + id + '"' : '') + '>'
        + '<div class="live" ' + attr + '><button class="instance">Get started</button></div>'
        + '<div class="label">Buttons</div></' + tag + '>';
    }
  }
  grid.innerHTML = html;
  for (const card of grid.querySelectorAll('probe-button-card')) {
    card.target.addEventListener('click', () => { card.dataset.activated = String(Number(card.dataset.activated ?? 0) + 1); });
  }
</script>`;

for (const engine of ['chromium', 'firefox', 'webkit']) {
  const browser = await playwright[engine].launch();
  console.log(`\n# ${engine} ${browser.version()}`);
  const p = await browser.newPage({ viewport: { width: 800, height: 600 } });
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.setContent(page);

  // Tab order, from the button before the cards.
  await p.focus('#before');
  const stops = [];
  for (let i = 0; i < 12; i += 1) {
    await p.keyboard.press('Tab');
    stops.push(
      await p.evaluate(() => {
        const a = document.activeElement;
        if (!a || a === document.body) return 'body';
        const inner = a.shadowRoot?.activeElement;
        return inner
          ? `${a.id}>${inner.localName}`
          : `${a.id || a.className || a.localName}`;
      }),
    );
  }
  console.log('tab stops:', stops.join(', '));

  for (const native of ['a', 'button']) {
    for (const name of ['plain', 'inert', 'aria-hidden']) {
      const id = `${native}-${name}`;
      await p.evaluate(() => {
        location.hash = '#reset';
      });
      const box = await p.locator(`#${id} .instance`).boundingBox();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await p.mouse.move(x, y);
      const hover = await p.evaluate(
        ([cardId, px, py]) => {
          const card = document.getElementById(cardId);
          const hit = document.elementFromPoint(px, py);
          const deep = card.shadowRoot.elementFromPoint(px, py);
          return {
            hostHover: card.matches(':hover'),
            targetHover: card.target.matches(':hover'),
            instanceHover: card.querySelector('.instance').matches(':hover'),
            hit: hit?.className || hit?.localName,
            deepHit: deep?.className || deep?.localName,
          };
        },
        [id, x, y],
      );
      await p.mouse.click(x, y);
      await p.waitForTimeout(50);
      const after = await p.evaluate((cardId) => {
        const card = document.getElementById(cardId);
        return {
          hash: location.hash,
          activated: card.dataset.activated ?? '0',
        };
      }, id);
      console.log(
        `${id}: pointer over the instance: host :hover ${hover.hostHover}, target :hover ${hover.targetHover}, instance :hover ${hover.instanceHover}, hit ${hover.hit}, hit in shadow ${hover.deepHit}; click: ${native === 'a' ? `hash ${after.hash}` : `card's button clicked ${after.activated}`}`,
      );
    }
  }

  if (engine === 'chromium') {
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Accessibility.enable');
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    for (const n of nodes) {
      const role = n.role?.value;
      if (
        role === 'link' ||
        (role === 'button' && n.name?.value !== 'before')
      ) {
        const children = (n.childIds ?? [])
          .map((cid) => nodes.find((m) => m.nodeId === cid))
          .filter(Boolean)
          .map((m) => `${m.role?.value}${m.ignored ? '(ignored)' : ''}`);
        console.log(
          `AX ${role} name ${JSON.stringify(n.name?.value)} focusable ${n.properties?.find((q) => q.name === 'focusable')?.value?.value ?? false} children [${children.join(', ')}]`,
        );
      }
    }
  }
  await browser.close();
}
