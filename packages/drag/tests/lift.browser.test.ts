/**
 * `drag:DRD-73`: the lift writes against the user agent's `[popover]` style only
 * what promotion changed, and keeps the visual's custom-property transitions.
 */
import { describe, expect, it } from 'vitest';
import {
  basicSortable,
  commands,
  grab,
  makeList,
  onCleanup,
  row,
} from './support/harness.ts';

/** The `UA_PROPS` that `[popover]` changes, as longhands. */
const POPOVER_PROPS = [
  'padding-top',
  'border-top-width',
  'border-top-style',
  'border-top-color',
  'overflow-x',
  'overflow-y',
  'color',
  'background-color',
] as const;

/** Adds `css` to the document for this test. */
function addStyle(css: string): void {
  const style = document.createElement('style');

  style.textContent = css;
  document.head.append(style);
  onCleanup(() => style.remove());
}

function readProps(element: Element): Record<string, string> {
  const style = getComputedStyle(element);

  return Object.fromEntries(
    POPOVER_PROPS.map((prop) => [prop, style.getPropertyValue(prop)]),
  );
}

// Registered once for the file: a registration can't be undone.
for (const name of ['--lift-test-level', '--lift-test-a', '--lift-test-b']) {
  CSS.registerProperty({
    name,
    syntax: '<number>',
    inherits: false,
    initialValue: '0',
  });
}

/** The visual's running transitions, by the property each animates. */
function transitions(element: Element): ReadonlyMap<string, CSSTransition> {
  return new Map(
    element
      .getAnimations()
      .map((animation) => [
        (animation as CSSTransition).transitionProperty,
        animation as CSSTransition,
      ]),
  );
}

/**
 * Grabs `#r0`, then adds the `held` class to it once its style in the top
 * layer is computed, so that the class's change is a style change of its own.
 */
async function liftAndHold(): Promise<HTMLElement> {
  await grab('#r0');
  expect(row('r0').matches(':popover-open')).toBe(true);
  getComputedStyle(row('r0')).getPropertyValue('transition');
  row('r0').classList.add('held');

  return row('r0');
}

describe('drag:DRD-73 lift styles', () => {
  it("should let the visual's own rules change its color and background-color during the lift", async () => {
    addStyle(`
      .row { color: rgb(1, 1, 1); background-color: rgb(2, 2, 2); }
      .row.held { color: rgb(9, 9, 9); background-color: rgb(8, 8, 8); }
    `);
    basicSortable(makeList(3));

    await grab('#r0');
    expect(row('r0').matches(':popover-open')).toBe(true);
    row('r0').classList.add('held');

    const { color, backgroundColor } = getComputedStyle(row('r0'));
    expect([color, backgroundColor]).toEqual(['rgb(9, 9, 9)', 'rgb(8, 8, 8)']);
    await commands.keyPress('Escape');
  });

  it('should keep the values that promotion would change on a visual with no author style', async () => {
    const list = makeList(3);

    list.style.color = 'rgb(5, 5, 5)';
    basicSortable(list);

    const before = readProps(row('r0'));

    await grab('#r0');
    expect(row('r0').matches(':popover-open')).toBe(true);
    expect(readProps(row('r0'))).toEqual(before);
    await commands.keyPress('Escape');
  });

  it('should start the transition of a custom property that changes during the lift', async () => {
    addStyle(`
      .row { --lift-test-level: 0; transition: --lift-test-level 1s linear; }
      .row.held { --lift-test-level: 1; }
    `);
    basicSortable(makeList(3));

    await grab('#r0');
    expect(row('r0').matches(':popover-open')).toBe(true);
    // The style is computed once in the top layer before the class changes it,
    // so that the change is a style change of its own.
    getComputedStyle(row('r0')).getPropertyValue('--lift-test-level');
    row('r0').classList.add('held');

    expect(
      row('r0')
        .getAnimations()
        .map((animation) => (animation as CSSTransition).transitionProperty),
    ).toEqual(['--lift-test-level']);
    await commands.keyPress('Escape');
  });

  it("should keep a custom property's transition with its function timing beside a standard property's transition", async () => {
    // The lift writes `translate: none`, so a resting `translate` makes that
    // write a change, which the visual's `translate` transition would animate.
    addStyle(`
      .row {
        --lift-test-a: 0;
        translate: 1px 0;
        transition: --lift-test-a 1s cubic-bezier(0.2, 0, 0, 1), translate 1s linear;
      }
      .row.held { --lift-test-a: 1; }
    `);
    basicSortable(makeList(3));

    const running = transitions(await liftAndHold());

    expect([...running.keys()]).toEqual(['--lift-test-a']);
    expect(running.get('--lift-test-a')!.effect!.getTiming().easing).toBe(
      'cubic-bezier(0.2, 0, 0, 1)',
    );
    await commands.keyPress('Escape');
  });

  it('should repeat a shorter transition longhand list for each custom property', async () => {
    addStyle(`
      .row {
        --lift-test-a: 0;
        --lift-test-b: 0;
        transition-property: --lift-test-a, --lift-test-b, opacity;
        transition-duration: 1s;
        transition-delay: 0s, 0.25s;
      }
      .row.held { --lift-test-a: 1; --lift-test-b: 1; }
    `);
    basicSortable(makeList(3));

    const running = transitions(await liftAndHold());
    const timing = (name: string) => {
      const { duration, delay } = running.get(name)!.effect!.getTiming();

      return { duration, delay };
    };

    expect(timing('--lift-test-b')).toEqual({ duration: 1000, delay: 250 });
    expect(timing('--lift-test-a')).toEqual({ duration: 1000, delay: 0 });
    await commands.keyPress('Escape');
  });
});
