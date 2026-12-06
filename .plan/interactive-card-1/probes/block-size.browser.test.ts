// Run as packages/material-x/tests/card/zz-block-size-probe.browser.test.ts, one engine
// at a time (vitest --project browser/<engine>), and removed after. Plain
// elements stand in for the cards: `block` for mx-card's flow-root host, and
// each other candidate for a block host whose <a> or <button> draws the card.
// Architect's probe for 533-Q1 (a), which makes the native element fill the
// host in both axes: is the card as tall as its row, and where is its content?
import { it } from 'vitest';
import { server } from 'vitest/browser';

const RESET = 'all: unset; box-sizing: border-box; padding: 16px;';
const PCT = 'display: flow-root; inline-size: 100%; block-size: 100%;';

type Made = { outer: HTMLElement; box: HTMLElement; text: HTMLElement };

function hosted(
  hostCss: string,
  tag: string,
  boxCss: string,
  text: string,
  wrapCss?: string,
): Made {
  const outer = el('span', hostCss);
  const box = el(tag, `${RESET} ${boxCss}`);
  if (tag === 'a') box.setAttribute('href', '#');
  const span = el('span', '');
  span.textContent = text;
  if (wrapCss === undefined) box.append(span);
  else {
    const wrap = el('div', wrapCss);
    wrap.append(span);
    box.append(wrap);
  }
  outer.append(box);
  return { outer, box, text: span };
}

// A real shadow root: the <button> holds a slot that is a box, and the text
// is light DOM, as in the card.
function shadowed(
  hostCss: string,
  boxCss: string,
  slotCss: string,
  text: string,
): Made {
  const outer = el('span', hostCss);
  const root = outer.attachShadow({ mode: 'open' });
  const box = el('button', `${RESET} ${boxCss}`);
  box.append(el('slot', slotCss));
  root.append(box);
  const span = el('span', '');
  span.textContent = text;
  outer.append(span);
  return { outer, box, text: span };
}

const CANDIDATES: Record<string, (text: string) => Made> = {
  block: (t) => {
    const outer = el(
      'div',
      'display: flow-root; padding: 16px; box-sizing: border-box;',
    );
    const span = el('span', '');
    span.textContent = t;
    outer.append(span);
    return { outer, box: outer, text: span };
  },
  aPct: (t) => hosted('display: flow-root;', 'a', PCT, t),
  btnPct: (t) => hosted('display: flow-root;', 'button', PCT, t),
  btnPctStart: (t) =>
    hosted('display: flow-root;', 'button', `${PCT} align-content: start;`, t),
  aGrid: (t) => hosted('display: grid;', 'a', 'display: flow-root;', t),
  btnGrid: (t) => hosted('display: grid;', 'button', 'display: flow-root;', t),
  btnGridStart: (t) =>
    hosted(
      'display: grid;',
      'button',
      'display: flow-root; align-content: start;',
      t,
    ),
  btnGridWrap: (t) =>
    hosted(
      'display: flow-root;',
      'button',
      'display: grid; inline-size: 100%; block-size: 100%;',
      t,
      'display: flow-root;',
    ),
  btnHostGridGridWrap: (t) =>
    hosted(
      'display: grid;',
      'button',
      'display: grid;',
      t,
      'display: flow-root;',
    ),
  btnShadowSlot: (t) =>
    shadowed(
      'display: flow-root;',
      'display: grid; inline-size: 100%; block-size: 100%;',
      'display: flow-root;',
      t,
    ),
  btnShadowContentsSlot: (t) =>
    shadowed(
      'display: flow-root;',
      'display: flow-root; inline-size: 100%; block-size: 100%;',
      '',
      t,
    ),
};

const LONG =
  'A longer label that wraps onto several lines in a column two hundred pixels wide';

function el(tag: string, css: string): HTMLElement {
  const e = document.createElement(tag);
  e.style.cssText = css;
  return e;
}

it('probe', () => {
  const out: Record<string, unknown> = { engine: server.browser };
  // Each container holds the candidate with "Short" and an mx-card stand-in
  // with LONG, so the row is as tall as the stand-in.
  const containers: Record<string, string> = {
    gridRow: 'display:grid; grid-template-columns: 200px 200px',
    flexRow: 'display:flex; inline-size:400px',
    flexRowFixed: 'display:flex; inline-size:400px; block-size:300px',
    gridFixedRow:
      'display:grid; grid-template-columns: 200px; grid-template-rows: 300px',
    block: 'inline-size:200px',
  };
  for (const [cname, ccss] of Object.entries(containers)) {
    const row: Record<string, unknown> = {};
    for (const [name, make] of Object.entries(CANDIDATES)) {
      const c = el('div', ccss);
      const made = make('Short');
      const sibling = CANDIDATES.block(LONG).outer;
      sibling.style.inlineSize = '200px';
      sibling.style.flex = 'none';
      c.append(made.outer);
      if (cname !== 'gridFixedRow' && cname !== 'block') c.append(sibling);
      document.body.append(c);
      const box = made.box.getBoundingClientRect();
      const text = made.text.getBoundingClientRect();
      row[name] = {
        rowB: Math.round(c.getBoundingClientRect().height),
        hostB: Math.round(made.outer.getBoundingClientRect().height),
        boxB: Math.round(box.height),
        boxI: Math.round(box.width),
        textTop: Math.round(text.top - box.top),
      };
      c.remove();
    }
    out[cname] = row;
  }
  throw new Error('PROBE ' + JSON.stringify(out));
});
