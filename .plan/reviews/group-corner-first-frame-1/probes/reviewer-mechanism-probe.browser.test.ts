// #614's recheck of #611 r2: what a consumer sees of three parts of the r2
// mechanism that the unit's rows don't reach. Copied into
// packages/material-x/tests/ only while it runs. Each row asserts the head's
// expected behavior and prints a PROBE line.
import { internals } from '@ydinjs/core/element.js';
import { expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import '../src/button/switch-button.ts';
import '../src/list/list-item.ts';
import '../src/list/sortable-list.ts';
import { ReorderEvent } from '../src/list/sortable-list.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import { nextFrame } from './browser.ts';

function shadowRoots(node: Node): ShadowRoot[] {
  const children = [...node.childNodes].flatMap(shadowRoots);
  const root = node instanceof Element ? node.shadowRoot : null;
  return root ? [root, ...shadowRoots(root), ...children] : children;
}

function cornerTransitions(root: Element): string[] {
  return shadowRoots(root)
    .flatMap((shadow) => shadow.getAnimations())
    .filter(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition &&
        animation.transitionProperty.endsWith('radius'),
    )
    .map((animation) => {
      const target = (animation.effect as KeyframeEffect).target!;
      const { host } = target.getRootNode() as ShadowRoot;
      return `${host.textContent} ${animation.transitionProperty}`;
    });
}

// The "otherwise it reads its slot" branch: a member that precedes the last.
it('order: should start no corner transition when a member is prepended in the task that inserts the group', async () => {
  const group = document.createElement('mx-connected-button-group');
  document.body.append(group);
  const [a, b, c] = ['A', 'B', 'C'].map((label) => {
    const button = document.createElement('mx-button');
    button.textContent = label;
    return button;
  });
  group.append(b!, c!);
  group.prepend(a!);
  const ends = [a, b, c].map((member) =>
    ['group-first', 'group-last'].filter((state) =>
      internals(member!).states.has(state),
    ),
  );
  getComputedStyle(a!).getPropertyValue('border-radius');
  await nextFrame();
  const transitions = cornerTransitions(group);
  console.log(
    `PROBE order: ends in the task ${JSON.stringify(ends)}, transitions ${transitions.length}`,
  );
  group.remove();
  expect({ ends, transitions }).toEqual({
    ends: [['group-first'], [], ['group-last']],
    transitions: [],
  });
});

// The queued read: a child that connects without `slotchange`.
it('queue: should show the selected option of a select whose options are defined after it', async () => {
  const select = document.createElement('mx-select');
  select.setAttribute('value', 'b');
  select.setAttribute('aria-label', 'Probe');
  select.innerHTML =
    '<late-probe-option value="a">A</late-probe-option><late-probe-option value="b">B</late-probe-option>';
  document.body.append(select);
  await nextFrame();
  const Option = customElements.get('mx-option')!;
  customElements.define('late-probe-option', class extends Option {});
  await nextFrame();
  const options = [...select.querySelectorAll('late-probe-option')];
  const read = {
    populated: internals(select).states.has('populated'),
    selected: options.map((option) => internals(option).states.has('selected')),
  };
  console.log(`PROBE queue: ${JSON.stringify(read)}`);
  select.remove();
  expect(read).toEqual({ populated: true, selected: [false, true] });
});

// The queued read, in a connected group: the tab stop of members defined after
// it. Before a group's update, each switch's control is in the tab order.
it('queue: should give one tab stop to a connected group whose switches are defined after it', async () => {
  const group = document.createElement('mx-connected-button-group');
  group.innerHTML =
    '<late-probe-switch value="a">A</late-probe-switch><late-probe-switch value="b">B</late-probe-switch>';
  document.body.append(group);
  await nextFrame();
  const Switch = customElements.get('mx-switch-button')!;
  customElements.define('late-probe-switch', class extends Switch {});
  await nextFrame();
  const outOfOrder = [...group.querySelectorAll('late-probe-switch')].map(
    (member) => member.shadowRoot!.querySelectorAll('[tabindex="-1"]').length,
  );
  console.log(
    `PROBE queue (group): controls out of the tab order ${JSON.stringify(outOfOrder)}`,
  );
  group.remove();
  expect(outOfOrder.reduce((sum, count) => sum + count, 0)).toBe(1);
});

// The copy: an item appended to a sortable list while a drag is in progress.
it('copy: should drop an item after an item appended during its drag', async () => {
  const list = document.createElement('mx-sortable-list');
  list.setAttribute('aria-label', 'Probe');
  list.innerHTML =
    '<mx-list-item>A</mx-list-item><mx-list-item>B</mx-list-item>';
  document.body.append(list);
  list.addEventListener('reorder', (event) => {
    const { item, next } = event as ReorderEvent;
    list.insertBefore(item, next);
  });
  await nextFrame();
  await nextFrame();
  const [a] = [...list.querySelectorAll('mx-list-item')] as HTMLElement[];
  const visual = a!.shadowRoot!.querySelector<HTMLElement>('.host') ?? a!;
  const box = visual.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  await commands.pointerPress(x, y);
  await commands.pointerMove(x, y + 12, 3);
  const c = document.createElement('mx-list-item');
  c.textContent = 'C';
  list.append(c);
  await nextFrame();
  await nextFrame();
  const cBox = c.getBoundingClientRect();
  await commands.pointerMove(x, cBox.top + cBox.height / 2 + 10, 8);
  await commands.pointerRelease();
  await expect
    .poll(() => list.querySelector('[data-drag-placeholder]') === null)
    .toBe(true);
  const order = [...list.children].map((child) => child.textContent);
  console.log(`PROBE copy: ${JSON.stringify(order)}`);
  list.remove();
  expect(order).toEqual(['B', 'C', 'A']);
});
