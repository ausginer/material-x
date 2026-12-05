// Run from packages/core/tests/controllers/ by probe.sh; the imports are relative to there.
// Reviewer's probe for #538: a container hidden by `display: none` alone
// (RD-116 property 1, Hiding). Not kept in the package.
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { useRovingTabindex } from '../../src/controllers/useRovingTabindex.ts';
import { cleanupDOM, host, nextFrame } from '../browser.ts';

afterEach(() => {
  cleanupDOM();
});

function mount() {
  const el = host((h) => {
    h.attachShadow({ mode: 'open' }).append(document.createElement('slot'));
    useRovingTabindex(h, {
      getAxis: () => 'vertical',
      isItem: (e): e is HTMLButtonElement => e instanceof HTMLButtonElement,
      nested: true,
    });
  });
  const containers = [
    document.createElement('div'),
    document.createElement('div'),
  ];
  const items = containers.flatMap((c) => {
    const b = [
      document.createElement('button'),
      document.createElement('button'),
    ];
    b.forEach((x, i) => (x.textContent = `b${i}`));
    c.append(...b);
    return b;
  });
  el.append(...containers);
  document.body.append(el);
  return { containers, items };
}

it('probe: an arrow passes the items of a container whose style is display none', async () => {
  const { containers, items } = mount();
  await nextFrame();
  containers[1]!.style.display = 'none';
  items[1]!.focus();
  await userEvent.setup().keyboard('{ArrowDown}');
  expect(document.activeElement).toBe(items[0]);
});

it('probe: the tab stop leaves the items of a container hidden by a class, at the next change', async () => {
  const { containers, items } = mount();
  const style = document.createElement('style');
  style.textContent = '.gone { display: none; }';
  document.head.append(style);
  await nextFrame();
  containers[0]!.classList.add('gone');
  // the next change of the observed kind: an attribute on an item
  items[3]!.setAttribute('hidden', '');
  items[3]!.removeAttribute('hidden');
  await nextFrame();
  style.remove();
  expect(items.map((i) => i.tabIndex)).toEqual([-1, -1, 0, -1]);
});
