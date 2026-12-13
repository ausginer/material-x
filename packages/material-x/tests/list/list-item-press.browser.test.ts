/**
 * `repo:RD-164` properties 3, 6, 7 and 9: what presses an interactive list
 * item, its press under reduced motion and forced colours, the static item,
 * and the document's listeners. A row reads the target of the press value's
 * newest animation, which `Spring` makes for each change, from the host's
 * `getAnimations()`. A timer, such as the touch delay, is faked rather than
 * awaited.
 */
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame, pixels } from '../browser.ts';
import {
  actionOf,
  centerOf,
  cornersOf,
  implementationOf,
  ITEM_CASES,
  mountItem,
  pointerPress,
  pressesOf,
  pressValueOf,
  targetOf,
} from './list-item-press.fixtures.ts';

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

// A link that the pointer moves off while pressed starts the browser's drag of
// the link, which cancels the pointer, and the press ends at that
// `pointercancel`. So the row presses the button item only.
describe.each([false, true])(
  'repo:RD-164 property 3: a pointer held off mx-list-button-item, with actions %s',
  (actions) => {
    it('should keep pressing while the pointer is off the item, and end at its release there', async () => {
      const item = await mountItem('mx-list-button-item', { actions });
      await pointerPress(implementationOf(item));
      const [x, y] = centerOf(implementationOf(item));
      await commands.pointerMove(x, y + 400, 3);

      expect(targetOf(item)).toBe(1);

      await commands.pointerRelease();

      expect(targetOf(item)).toBe(0);
    });
  },
);

describe.each(ITEM_CASES)('%s', (_, tag, actions) => {
  describe('repo:RD-164 property 3: disabled and disconnected', () => {
    it('should not press a disabled item by a pointer', async () => {
      const item = await mountItem(tag, { actions, disabled: true });
      await pointerPress(implementationOf(item));
      await commands.pointerRelease();

      expect(pressesOf(item)).toEqual([]);
    });

    it('should end the press when the item is disabled', async () => {
      const item = await mountItem(tag, { actions });
      await pointerPress(implementationOf(item));

      expect(targetOf(item)).toBe(1);

      item.toggleAttribute('disabled', true);
      await nextFrame();

      expect(targetOf(item)).toBe(0);
    });

    it('should be at rest, with no running animation, when it connects again after a removal while pressed', async () => {
      const item = await mountItem(tag, { actions });
      const list = item.parentElement!;
      await pointerPress(implementationOf(item));
      item.remove();
      list.append(item);

      expect([
        pressValueOf(item),
        pressesOf(item).filter(({ playState }) => playState === 'running'),
      ]).toEqual([0, []]);
    });
  });
});

describe('repo:RD-164 property 3: keys', () => {
  it('should press mx-list-button-item while Space is held, and end at its release', async () => {
    const item = await mountItem('mx-list-button-item');
    implementationOf(item).focus();
    await userEvent.keyboard('[Space>]');

    expect(targetOf(item)).toBe(1);

    await userEvent.keyboard('[/Space]');

    expect(targetOf(item)).toBe(0);
  });

  it('should end mx-list-button-item’s press when it loses focus while Space is held', async () => {
    const item = await mountItem('mx-list-button-item');
    implementationOf(item).focus();
    await userEvent.keyboard('[Space>]');
    onTestFinished(async () => {
      await userEvent.keyboard('[/Space]');
    });
    implementationOf(item).blur();

    expect(targetOf(item)).toBe(0);
  });

  it('should not press mx-list-button-item by Enter', async () => {
    const item = await mountItem('mx-list-button-item');
    implementationOf(item).focus();
    await userEvent.keyboard('[Enter>]');
    onTestFinished(async () => {
      await userEvent.keyboard('[/Enter]');
    });

    expect(pressesOf(item)).toEqual([]);
  });

  it.each(['[Space>]', '[Enter>]'])(
    'should not press mx-list-link-item by %s',
    async (key) => {
      const item = await mountItem('mx-list-link-item');
      implementationOf(item).focus();
      await userEvent.keyboard(key);
      onTestFinished(async () => {
        await userEvent.keyboard(key.replace('[', '[/').replace('>', ''));
      });

      expect(pressesOf(item)).toEqual([]);
    },
  );

  it('should not press a disabled mx-list-button-item by Space', async () => {
    const item = await mountItem('mx-list-button-item', { disabled: true });
    // A disabled `<button>` takes no focus, so no key reaches it from the
    // keyboard. Its `keydown` is dispatched, to show that the press refuses
    // it too.
    implementationOf(item).dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    );

    expect(pressesOf(item)).toEqual([]);
  });
});

/** Dispatches a touch's pointer event of `type` on `target`. */
function touch(
  target: EventTarget,
  type: 'pointerdown' | 'pointerup' | 'pointercancel',
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      isPrimary: true,
      pointerId: 7,
      pointerType: 'touch',
    }),
  );
}

describe('repo:RD-164 property 3: a touch', () => {
  it('should press at the ripple’s delay of a held touch, and end at its release', async () => {
    const item = await mountItem('mx-list-button-item');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(implementationOf(item), 'pointerdown');
    vi.advanceTimersByTime(149);

    expect(targetOf(item)).toBeNull();

    vi.advanceTimersByTime(1);

    expect(targetOf(item)).toBe(1);

    touch(document, 'pointerup');

    expect(targetOf(item)).toBe(0);
  });

  it('should start and end the press at once for a touch released before the delay', async () => {
    const item = await mountItem('mx-list-button-item');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(implementationOf(item), 'pointerdown');
    vi.advanceTimersByTime(100);
    touch(document, 'pointerup');
    const press = pressesOf(item).at(-1)!;
    const values = [0, 50, 150].map((ms) => {
      press.pause();
      press.currentTime = ms;

      return pressValueOf(item);
    });

    expect([targetOf(item), values]).toEqual([0, [0, 0, 0]]);
  });

  it('should not press for a touch that the browser cancels during the delay', async () => {
    const item = await mountItem('mx-list-button-item');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(implementationOf(item), 'pointerdown');
    vi.advanceTimersByTime(100);
    touch(document, 'pointercancel');
    vi.advanceTimersByTime(100);

    expect(pressesOf(item)).toEqual([]);
  });
});

describe('repo:RD-164 property 3: an action’s press', () => {
  it('should not press the item for a press on its action, which presses itself', async () => {
    const item = await mountItem('mx-list-button-item', { actions: true });
    await pointerPress(implementationOf(actionOf(item)));

    // The action's press moves on its `.host` (`repo:RD-168` property 2).
    expect([
      pressesOf(item),
      targetOf(implementationOf(actionOf(item))),
    ]).toEqual([[], 1]);
  });

  it('should not press the action for a press on the item', async () => {
    const item = await mountItem('mx-list-button-item', { actions: true });
    await pointerPress(implementationOf(item));

    expect([
      targetOf(item),
      pressesOf(implementationOf(actionOf(item))),
    ]).toEqual([1, []]);
  });
});

// The rows emulate a media feature, so they run where #656's rule runs them.
describe.skipIf(server.provider !== 'playwright')(
  'repo:RD-164 property 3: forced colours',
  () => {
    it('should press under forced colours', async () => {
      await commands.emulateForcedColors(true);
      onTestFinished(async () => {
        await commands.emulateForcedColors(false);
      });
      const item = await mountItem('mx-list-button-item');
      await pointerPress(implementationOf(item));

      expect(targetOf(item)).toBe(1);
    });
  },
);

describe('repo:RD-164 property 6: reduced motion', () => {
  it('should set the press at once, with no running animation', async () => {
    // As S1's R8: the stub answers the preference in every engine.
    const matchMedia = window.matchMedia.bind(window);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').media;
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
      const list = matchMedia(query);

      return list.media === reduce
        ? (Object.create(list, { matches: { value: true } }) as MediaQueryList)
        : list;
    });
    const item = await mountItem('mx-list-button-item');
    await pointerPress(implementationOf(item));

    expect([
      pressValueOf(item),
      pressesOf(item).filter(({ playState }) => playState === 'running'),
    ]).toEqual([1, []]);
  });
});

describe('repo:RD-164 property 7: the static item', () => {
  // Firefox keeps `:hover` on an element while the pointer that pressed it is
  // down, wherever it is, so the corner at rest is the hovered one there.
  it('should keep mx-list-item’s resting corners while it is pressed', async () => {
    const SHAPES = [
      'md.comp.list.list-item.container.expressive.shape',
      'md.comp.list.list-item.hovered.container.expressive.shape',
    ];
    const { values } = await commands.resolveMaterialTokens({ tokens: SHAPES });
    const item = await mountItem('mx-list-item');
    await commands.pointerPress(...centerOf(item));
    const [x, y] = centerOf(item);
    await commands.pointerMove(x, y + 400, 3);
    await nextFrame();
    const rest = pixels(
      String(values[SHAPES[item.matches(':hover') ? 1 : 0]!]),
    );

    expect([item.matches(':active'), cornersOf(item)]).toEqual([
      true,
      [rest, rest, rest, rest],
    ]);
  });
});

describe('repo:RD-164 property 9: the document’s listeners', () => {
  /** The document's listeners of `pointerup` and `pointercancel`, by call. */
  function watchDocument() {
    const add = vi.spyOn(document, 'addEventListener');
    const remove = vi.spyOn(document, 'removeEventListener');
    const pointerEnds = (spy: typeof add) =>
      spy.mock.calls
        .filter(([type]) => type === 'pointerup' || type === 'pointercancel')
        .map(([type, , options]) => [type, options]);

    return {
      added: () => pointerEnds(add),
      removed: () => pointerEnds(remove),
    };
  }

  const LISTENED = [
    ['pointerup', true],
    ['pointercancel', true],
  ];

  it('should add no listener at construction', async () => {
    const watch = watchDocument();
    await mountItem('mx-list-button-item');

    expect(watch.added()).toEqual([]);
  });

  it('should listen in the capture phase from a pointer press until its release', async () => {
    const item = await mountItem('mx-list-button-item');
    const watch = watchDocument();
    await pointerPress(implementationOf(item));
    const during = [watch.added(), watch.removed()];
    await commands.pointerRelease();

    expect([during, watch.removed()]).toEqual([[LISTENED, []], LISTENED]);
  });

  it('should remove the listeners when the item disconnects while pressed', async () => {
    const item = await mountItem('mx-list-button-item');
    const watch = watchDocument();
    await pointerPress(implementationOf(item));
    item.remove();

    expect([watch.added(), watch.removed()]).toEqual([LISTENED, LISTENED]);
  });

  it('should add no listener for a press by Space', async () => {
    const item = await mountItem('mx-list-button-item');
    const watch = watchDocument();
    implementationOf(item).focus();
    await userEvent.keyboard('[Space>]');
    onTestFinished(async () => {
      await userEvent.keyboard('[/Space]');
    });

    expect([targetOf(item), watch.added()]).toEqual([1, []]);
  });
});
