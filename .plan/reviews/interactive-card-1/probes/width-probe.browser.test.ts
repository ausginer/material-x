// Feature proof of #547: the inline size of mx-card, mx-link-card and
// mx-button-card with the content "Short", in four containers. Copied into
// packages/material-x/tests/card/ to run, and removed after; it reports
// through a thrown error, because the runner silences the console.
import { it } from 'vitest';
import { server } from 'vitest/browser';
import '../../src/card/button-card.ts';
import '../../src/card/card.ts';
import '../../src/card/link-card.ts';

const TAGS = ['mx-card', 'mx-link-card', 'mx-button-card'] as const;

function make(tag: string, text = 'Short'): HTMLElement {
  const card = document.createElement(tag);
  card.textContent = text;
  if (tag === 'mx-link-card') card.setAttribute('href', '#x');
  return card;
}

function box(card: HTMLElement): HTMLElement {
  return card.shadowRoot?.querySelector<HTMLElement>('.host') ?? card;
}

function width(card: HTMLElement): number {
  return Math.round(box(card).getBoundingClientRect().width);
}

it('probe widths', () => {
  const out: Record<string, unknown> = { engine: server.browser };
  out.supports = {
    stretch: CSS.supports('inline-size', 'stretch'),
    webkitFill: CSS.supports('inline-size', '-webkit-fill-available'),
    mozAvailable: CSS.supports('inline-size', '-moz-available'),
  };
  for (const [name, css] of [
    ['block400', 'inline-size:400px'],
    ['flexRow600', 'display:flex; inline-size:600px'],
    [
      'flexCol400center',
      'display:flex; flex-direction:column; align-items:center; inline-size:400px',
    ],
    [
      'grid400',
      'display:grid; inline-size:400px; grid-template-columns: 1fr 1fr',
    ],
  ] as const) {
    const result: Record<string, unknown> = {};
    for (const tag of TAGS) {
      const container = document.createElement('div');
      container.style.cssText = css;
      const card = make(tag);
      container.append(card);
      if (name === 'flexRow600') {
        const sibling = document.createElement('div');
        sibling.style.cssText = 'flex: none; inline-size: 100px';
        container.append(sibling);
      }
      document.body.append(container);
      result[tag] = width(card);
      if (tag === 'mx-button-card') {
        result.buttonComputed = getComputedStyle(box(card)).inlineSize;
      }
      container.remove();
    }
    out[name] = result;
  }
  // The three elements side by side in one flex row.
  const row = document.createElement('div');
  row.style.cssText = 'display:flex; inline-size:900px';
  const cards = TAGS.map((tag) => make(tag));
  row.append(...cards);
  document.body.append(row);
  out.rowOfThree = cards.map(width);
  row.remove();
  // Two button cards, then two mx-cards, with a short and a longer label.
  const mixed = document.createElement('div');
  mixed.style.cssText = 'display:flex; inline-size:900px';
  const four = [
    make('mx-button-card'),
    make('mx-button-card', 'A longer label here'),
    make('mx-card'),
    make('mx-card', 'A longer label here'),
  ];
  mixed.append(...four);
  document.body.append(mixed);
  out.rowMixed = four.map(width);
  mixed.remove();
  throw new Error('PROBE ' + JSON.stringify(out));
});
