/**
 * A press on the bar of an open `mx-search-view`, beside its field (#1374): the
 * field has the focus, and the caret is at the start or the end of the text.
 * Each row presses for real, types a key and reads the value.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { centreOf, nextFrame } from '../browser.ts';
import { createView, open, type View } from './search.fixtures.ts';

type Point = readonly [x: number, y: number];
type Caret = 'start' | 'end';

const VALUE = '12345';
/** `VALUE` after the key 9 with the caret at its start or at its end. */
const TYPED: Readonly<Record<Caret, string>> = {
  start: '912345',
  end: '123459',
};

/** How far from the bar's edge a press is, in px. */
const EDGE = 3;

const PLACES: ReadonlyArray<
  readonly [place: string, caret: Caret, point: (view: View) => Point]
> = [
  [
    'above the text',
    'start',
    ({ header, field }) => [
      centreOf(field)[0],
      header.getBoundingClientRect().top + EDGE,
    ],
  ],
  [
    'below the text',
    'end',
    ({ header, field }) => [
      centreOf(field)[0],
      header.getBoundingClientRect().bottom - EDGE,
    ],
  ],
  [
    'before the text',
    'start',
    ({ header, field }) => [
      header.getBoundingClientRect().left + EDGE,
      centreOf(field)[1],
    ],
  ],
  [
    'on the leading icon',
    'start',
    ({ view }) => centreOf(view.querySelector('[slot=lead]')!),
  ],
  [
    'on the trailing icon',
    'end',
    ({ view }) => centreOf(view.querySelector('[slot=trail]')!),
  ],
];

/** Opens a view that holds `value`, with the caret after two characters. */
async function openView(
  options: Parameters<typeof createView>[0],
  value = VALUE,
): Promise<View> {
  const view = await createView({ lead: 'icon', trail: 'icon', ...options });
  await open(view);
  view.view.value = value;
  view.field.setSelectionRange(2, 2);

  return view;
}

async function press([x, y]: Point): Promise<void> {
  await commands.pointerPress(x, y);
  await commands.pointerRelease();
  await nextFrame();
}

afterEach(async () => {
  // A row that fails mid-press leaves the button down.
  await commands.pointerRelease().catch(() => {});
});

describe.each([
  ['full-screen', undefined],
  ['docked', 'docked'],
] as const)(
  '%s mx-search-view pressed beside its field (#1374)',
  (_, layout) => {
    it.each(PLACES)(
      'should put the caret by a press %s at the %s',
      async (__, caret, point) => {
        const view = await openView({ layout });
        await press(point(view));
        await userEvent.keyboard('9');

        expect(view.view.value).toBe(TYPED[caret]);
      },
    );

    // The one engine whose touch a command dispatches.
    it.runIf(server.browser === 'chromium').each(PLACES)(
      'should put the caret by a tap %s at the %s',
      async (__, caret, point) => {
        const view = await openView({ layout });
        const tapped = new Promise((resolve) => {
          view.header.addEventListener('click', resolve, { once: true });
        });
        await commands.touch('touchStart', point(view));
        await commands.touch('touchEnd');
        await tapped;
        await userEvent.keyboard('9');

        expect(view.view.value).toBe(TYPED[caret]);
      },
    );

    it('should put the caret by a press before a right-to-left text at its start', async () => {
      const value = 'אבגדה';
      const view = await openView({ layout, dir: 'rtl' }, value);
      await press([
        view.header.getBoundingClientRect().right - EDGE,
        centreOf(view.field)[1],
      ]);
      await userEvent.keyboard('9');

      expect(view.view.value).toBe(`9${value}`);
    });

    it("should give an mx-icon-button in trail its press's focus and click", async () => {
      const view = await openView({ layout, trail: 'button' });
      const button = view.view.querySelector('[slot=trail]')!;
      const clicks: Array<EventTarget | null> = [];
      view.view.addEventListener('click', ({ target }) => {
        clicks.push(target);
      });
      await press(centreOf(button.shadowRoot!.querySelector('.host')!));

      expect([clicks, document.activeElement]).toEqual([[button], button]);
    });
  },
);
