import { afterEach, describe, expect, it, vi } from 'vitest';
import { commands } from 'vitest/browser';
import type Slider from '../src/slider/slider.ts';
import { nextFrame, settleAnimations } from './browser.ts';
import {
  boxOf,
  CASES,
  HREF,
  render,
  SLIDER_FRACTION,
  SLIDER_WIDTH,
  TARGET,
  type Axis,
  type Case,
  type Kind,
} from './press-target.fixtures.ts';

/*
 * The 48px press target of each control drawn under 48px in an axis
 * (`repo:RD-95` properties 1 to 3): a pointer's press and hover inside the
 * target, past the control's box, are the control's, and the target adds
 * nothing to the layout. `mx-switch`'s target has its own rows.
 */

let listeners = new AbortController();

afterEach(async () => {
  listeners.abort();
  listeners = new AbortController();
  // Only a link row's press sets the hash. WebKit throws on more than 100
  // `replaceState` calls in 10 seconds, so a row that left no hash makes none.
  if (location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  await commands.pointerRelease().catch(() => {});
});

/**
 * The events of an activation that reach `element`, in order. A slider's
 * `input` and `change` carry its value, with consecutive repeats of `input`
 * left out, and a link button's navigation is `navigation`.
 */
function recordActivation(element: HTMLElement, kind: Kind): string[] {
  const log: string[] = [];
  const { signal } = listeners;

  for (const type of kind === 'slider'
    ? ['input', 'change']
    : ['click', 'input', 'change']) {
    element.addEventListener(
      type,
      () => {
        const entry =
          kind === 'slider' ? `${type} ${(element as Slider).value}` : type;

        if (log.at(-1) !== entry || type !== 'input') {
          log.push(entry);
        }
      },
      { signal },
    );
  }

  if (kind === 'link') {
    window.addEventListener(
      'hashchange',
      () => {
        log.push(location.hash === HREF ? 'navigation' : location.hash);
      },
      { signal },
    );
  }

  return log;
}

const ACTIVATION: Readonly<Record<Kind, readonly string[]>> = {
  button: ['click'],
  link: ['click', 'navigation'],
  switch: ['click', 'input', 'change'],
  checkable: ['click', 'input', 'change'],
  slider: [`input ${SLIDER_FRACTION * 100}`, `change ${SLIDER_FRACTION * 100}`],
};

/** A press at a viewport point, and the activation that reaches `element`. */
async function pressAt(
  element: HTMLElement,
  kind: Kind,
  [x, y]: readonly [number, number],
): Promise<readonly string[]> {
  const log = recordActivation(element, kind);

  await commands.pointerPress(x, y);
  await commands.pointerRelease();
  // A navigation's `hashchange` is a task of its own.
  await new Promise((resolve) => {
    setTimeout(resolve);
  });
  await nextFrame();

  return log;
}

type Side = 'start' | 'end';

/** How far the target reaches past the box on one side of an axis, in px. */
function reachOf(rect: DOMRect, axis: Axis): number {
  return (TARGET - (axis === 'block' ? rect.height : rect.width)) / 2;
}

/**
 * The viewport point `offset` px past the box's edge on a side of an axis:
 * at the box's centre along that edge, or, on a slider's block axis, at the
 * pressed fraction.
 */
function pointPast(
  rect: DOMRect,
  kind: Kind,
  axis: Axis,
  side: Side,
  offset: number,
): readonly [number, number] {
  if (axis === 'block') {
    const x =
      kind === 'slider'
        ? rect.left + 2 + SLIDER_FRACTION * (SLIDER_WIDTH - 4)
        : rect.left + rect.width / 2;

    return [x, side === 'start' ? rect.top - offset : rect.bottom + offset];
  }

  return [
    side === 'start' ? rect.left - offset : rect.right + offset,
    rect.top + rect.height / 2,
  ];
}

const EXTENDED = CASES.flatMap((test) =>
  test.axes.flatMap((axis) =>
    (['start', 'end'] as const).map((side) => ({ ...test, axis, side })),
  ),
);

/** The hover state layer's opacity: the ripple's `::before`. */
function hoverLayerOpacity(element: HTMLElement): string {
  const ripple = element.shadowRoot!.querySelector('.ripple')!;

  return getComputedStyle(ripple, '::before').opacity;
}

/** The ripple: `hidden`, or the opacity of its hover state layer. */
function drawnLayer(element: HTMLElement): string {
  const ripple = element.shadowRoot!.querySelector('.ripple')!;

  return getComputedStyle(ripple).display === 'none'
    ? 'hidden'
    : hoverLayerOpacity(element);
}

/** The `.host`'s four corner radii, once its transitions end. */
async function readRadius(element: HTMLElement): Promise<string> {
  await settleAnimations(element);
  const style = getComputedStyle(boxOf(element, 'button'));

  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].join(' ');
}

describe('press target', () => {
  describe.each(CASES)('$name', (test) => {
    it('should be under 48px in the axes the table extends, and only those', () => {
      const rect = boxOf(render(test), test.kind).getBoundingClientRect();

      expect({
        block: rect.height < TARGET,
        inline: rect.width < TARGET,
      }).toStrictEqual({
        block: test.axes.includes('block'),
        inline: test.axes.includes('inline'),
      });
    });

    it('should keep its box with the target and without it', () => {
      const element = render(test);
      const box = boxOf(element, test.kind);
      const target =
        element.shadowRoot!.querySelector<HTMLElement>('.press-target')!;
      const withTarget = [
        box.getBoundingClientRect().toJSON(),
        element.getBoundingClientRect().toJSON(),
      ];

      target.style.display = 'none';

      expect([
        box.getBoundingClientRect().toJSON(),
        element.getBoundingClientRect().toJSON(),
      ]).toStrictEqual(withTarget);
    });
  });

  describe.each(EXTENDED)('$name, $axis $side', (test) => {
    it('should take a press 1px inside the target, past the box', async () => {
      const element = render(test);
      const rect = boxOf(element, test.kind).getBoundingClientRect();
      const point = pointPast(
        rect,
        test.kind,
        test.axis,
        test.side,
        reachOf(rect, test.axis) - 1,
      );

      expect(await pressAt(element, test.kind, point)).toStrictEqual(
        ACTIVATION[test.kind],
      );
    });

    it('should take no press 1px outside the target', async () => {
      const element = render(test);
      const rect = boxOf(element, test.kind).getBoundingClientRect();
      const point = pointPast(
        rect,
        test.kind,
        test.axis,
        test.side,
        reachOf(rect, test.axis) + 1,
      );

      expect(await pressAt(element, test.kind, point)).toStrictEqual([]);
    });
  });

  describe.each(CASES)('$name, hovered past the box', (test) => {
    async function hover(element: HTMLElement): Promise<void> {
      const rect = boxOf(element, test.kind).getBoundingClientRect();

      await commands.pointerMove(
        ...pointPast(
          rect,
          test.kind,
          'block',
          'start',
          reachOf(rect, 'block') - 1,
        ),
        1,
      );
    }

    it('should match :hover with the pointer 1px inside the target', async () => {
      const element = render(test);

      await hover(element);

      expect(element.matches(':hover')).toBe(true);
    });

    it.skipIf(test.kind === 'slider')(
      'should draw the hover state layer, and remove it when the pointer leaves',
      async () => {
        const element = render(test);

        await hover(element);
        await vi.waitFor(() => {
          expect(hoverLayerOpacity(element)).not.toBe('0');
        });

        await commands.pointerMove(0, 0, 1);
        await vi.waitFor(() => {
          expect(hoverLayerOpacity(element)).toBe('0');
        });
      },
    );
  });

  describe.each([
    ['mx-button medium', 'block', { size: 'medium' }, 'G'],
    ['mx-button medium', 'inline', { size: 'medium' }, 'G'],
    [
      'mx-button xsmall labelled 48px or wider',
      'inline',
      { size: 'xsmall' },
      'Continue',
    ],
    [
      'mx-icon-button medium',
      'block',
      { size: 'medium', 'aria-label': 'G' },
      '',
    ],
    ['mx-search-bar', 'block', {}, 'Search'],
  ] as const)(
    "%s, its %s axis, which isn't extended",
    (name, axis, attributes, text) => {
      const kind = 'button';
      const test: Case = {
        name,
        kind,
        axes: [],
        tag: name.split(' ')[0]!,
        attributes,
        text,
      };

      it.each(['start', 'end'] as const)(
        'should take no press 1px past the box at its %s',
        async (side) => {
          const element = render(test);
          const rect = boxOf(element, kind).getBoundingClientRect();

          expect(
            await pressAt(element, kind, pointPast(rect, kind, axis, side, 1)),
          ).toStrictEqual([]);
        },
      );
    },
  );

  describe.each<Omit<Case, 'axes'> & { wrap: string | null }>([
    {
      name: 'a disabled mx-button',
      kind: 'button',
      wrap: null,
      tag: 'mx-button',
      attributes: { size: 'xsmall', disabled: '' },
    },
    {
      name: 'an mx-button in a disabled group',
      kind: 'button',
      wrap: 'mx-button-group',
      tag: 'mx-button',
      attributes: { size: 'xsmall' },
    },
    {
      name: 'an mx-link-button in a disabled group',
      kind: 'link',
      wrap: 'mx-button-group',
      tag: 'mx-link-button',
      attributes: { size: 'xsmall', href: HREF },
    },
    {
      name: 'a disabled mx-checkbox',
      kind: 'checkable',
      wrap: null,
      tag: 'mx-checkbox',
      attributes: { disabled: '', 'aria-label': 'G' },
    },
    {
      name: 'an mx-checkbox in a disabled fieldset',
      kind: 'checkable',
      wrap: 'fieldset',
      tag: 'mx-checkbox',
      attributes: { 'aria-label': 'G' },
    },
    {
      name: 'a disabled mx-slider',
      kind: 'slider',
      wrap: null,
      tag: 'mx-slider',
      attributes: { disabled: '', 'aria-label': 'G' },
    },
  ])('$name', ({ wrap, ...test }) => {
    const { kind } = test;

    async function renderDisabled(): Promise<HTMLElement> {
      let parent: Element = document.body;

      if (wrap) {
        parent = document.createElement(wrap);
        parent.toggleAttribute('disabled', true);
        document.body.append(parent);
      }

      const element = render({ ...test, axes: [], text: 'G' }, parent);
      await nextFrame();

      return element;
    }

    function pointInTarget(element: HTMLElement): readonly [number, number] {
      const rect = boxOf(element, kind).getBoundingClientRect();

      return pointPast(
        rect,
        kind,
        'block',
        'start',
        reachOf(rect, 'block') - 1,
      );
    }

    it('should take no press 1px inside the target, past the box', async () => {
      const element = await renderDisabled();

      expect(
        await pressAt(element, kind, pointInTarget(element)),
      ).toStrictEqual([]);
    });

    // A disabled button takes the pointer and matches `:hover`, as a disabled
    // native `<button>` does, so its rows read what it draws.
    it.runIf(kind === 'checkable' || kind === 'slider')(
      'should not match :hover with the pointer 1px inside the target',
      async () => {
        const element = await renderDisabled();

        await commands.pointerMove(...pointInTarget(element), 1);

        expect(element.matches(':hover')).toBe(false);
      },
    );

    it.runIf(kind === 'button' || kind === 'link')(
      'should draw no hover state layer with the pointer 1px inside the target',
      async () => {
        const element = await renderDisabled();

        await commands.pointerMove(...pointInTarget(element), 1);
        await nextFrame();

        expect(drawnLayer(element)).toMatch(/^(hidden|0)$/u);
      },
    );

    it.runIf(kind === 'button' || kind === 'link')(
      'should draw no hover shape with the pointer 1px inside the target',
      async () => {
        const element = await renderDisabled();
        const rest = await readRadius(element);

        await commands.pointerMove(...pointInTarget(element), 1);
        await nextFrame();

        expect(await readRadius(element)).toBe(rest);
      },
    );
  });
});
