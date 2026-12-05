// Run as packages/material-x/tests/card/zz-button-width-probe.browser.test.ts, one engine
// at a time (vitest --project browser/<engine>), and removed after. Plain
// elements stand in for the cards: `block` for mx-card, `btn*` for a <button>
// as the box under a display: contents host, `hostBox` for a block host whose
// <button> fills it.
// Architect's probe for #547 reviewer-1: candidate CSS for a <button> whose box
// sizes as a block box does, in four containers.
import { it } from 'vitest';
import { server } from 'vitest/browser';

const RESET = 'all: unset; box-sizing: border-box; padding: 16px;';
const CANDIDATES: Record<string, (text: string) => HTMLElement> = {
  block: (t) =>
    el('div', 'display: flow-root; padding: 16px; box-sizing: border-box;', t),
  btnAuto: (t) => el('button', `${RESET} display: flow-root;`, t),
  btnBlockAuto: (t) => el('button', `${RESET} display: block;`, t),
  btnStretch: (t) =>
    el(
      'button',
      `${RESET} display: flow-root; inline-size: -webkit-fill-available; inline-size: -moz-available; inline-size: stretch;`,
      t,
    ),
  btnFlexStretch: (t) =>
    el(
      'button',
      `${RESET} display: flow-root; inline-size: stretch; flex: 0 1 auto; flex-basis: max-content;`,
      t,
    ),
  hostBox: (t) => {
    const host = el('span', 'display: block;', '');
    host.append(
      el('button', `${RESET} display: flow-root; inline-size: 100%;`, t),
    );
    return host;
  },
};

function el(tag: string, css: string, text: string): HTMLElement {
  const e = document.createElement(tag);
  e.style.cssText = css;
  e.textContent = text;
  return e;
}

it('probe', () => {
  const out: Record<string, unknown> = { engine: server.browser };
  const containers = {
    block400: 'inline-size:400px',
    flexRow600: 'display:flex; inline-size:600px',
    flexColCenter400:
      'display:flex; flex-direction:column; align-items:center; inline-size:400px',
    grid400: 'display:grid; inline-size:400px; grid-template-columns: 1fr 1fr',
    inlineBlockParent: 'display:inline-block',
  };
  for (const [cname, ccss] of Object.entries(containers)) {
    const row: Record<string, number> = {};
    for (const [name, make] of Object.entries(CANDIDATES)) {
      const c = el('div', ccss, '');
      const item = make('Short');
      c.append(item);
      if (cname === 'flexRow600')
        c.append(el('div', 'flex: none; inline-size: 100px', ''));
      document.body.append(c);
      row[name] = Math.round(item.getBoundingClientRect().width);
      c.remove();
    }
    out[cname] = row;
  }
  throw new Error('PROBE ' + JSON.stringify(out));
});
