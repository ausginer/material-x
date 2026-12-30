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
import { nextFrame, pixels, settleAnimations } from '../browser.ts';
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
// the link, which ends the press (`repo:RD-166`). So the row presses the button
// item only.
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

  it.each([
    ['bubbling', false],
    ['capture', true],
  ])(
    'should keep mx-list-button-item at rest while Space is held after a listener in the %s phase canceled its keydown (#1313)',
    async (_, capture) => {
      const item = await mountItem('mx-list-button-item');
      item.addEventListener('keydown', (event) => event.preventDefault(), {
        capture,
      });
      implementationOf(item).focus();
      await userEvent.keyboard('[Space>]');
      onTestFinished(async () => {
        await userEvent.keyboard('[/Space]');
      });
      await settleAnimations(item);

      expect(pressValueOf(item)).toBe(0);
    },
  );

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

describe(
  'repo:RD-164 property 3: forced colours',
  { tags: ['playwright'] },
  () => {
    it('should press under forced colours', async () => {
      await commands.emulateForcedColors(true);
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

/**
 * Presses `item`'s link and moves the pointer 400px off it, which starts the
 * browser's drag of the link.
 */
async function dragLinkOff(item: HTMLElement): Promise<void> {
  const [x, y] = centerOf(implementationOf(item));
  await commands.pointerPress(x, y);
  await commands.pointerMove(x, y + 400, 5);
  await nextFrame();
}

/**
 * The listeners of `types` that the document is given, by call: each one's
 * type and options, and whether its signal is aborted, which releases it.
 */
function watchDocument(
  types: readonly string[] = ['pointerup', 'pointercancel'],
) {
  const add = vi.spyOn(document, 'addEventListener');
  const calls = () => add.mock.calls.filter(([type]) => types.includes(type));

  return {
    added: () => calls().map(([type, , options]) => [type, options]),
    aborted: () =>
      calls().map(
        ([, , options]) =>
          (options as AddEventListenerOptions | undefined)?.signal?.aborted,
      ),
  };
}

const LISTENED = [
  ['pointerup', { capture: true, signal: expect.any(AbortSignal) }],
  ['pointercancel', { capture: true, signal: expect.any(AbortSignal) }],
];

describe('repo:RD-166 property 2: the start of a drag', () => {
  // safaridriver starts no native drag.
  it.skipIf(server.browser === 'safari')(
    'should end the press of mx-list-link-item when the browser starts the drag of its link',
    async () => {
      const item = await mountItem('mx-list-link-item');

      await dragLinkOff(item);
      const moved = targetOf(item);
      await commands.pointerRelease();
      await nextFrame();

      expect([moved, targetOf(item)]).toEqual([0, 0]);
    },
  );

  it('should not press for a touch in its delay when the drag of the link starts, nor after its cancel', async () => {
    const item = await mountItem('mx-list-link-item');
    const link = implementationOf(item);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(link, 'pointerdown');
    vi.advanceTimersByTime(50);
    // Playwright drives no touch drag, so the row dispatches the drag's start.
    link.dispatchEvent(
      new DragEvent('dragstart', {
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
    vi.advanceTimersByTime(200);
    const afterDelay = pressesOf(item).length;
    touch(document, 'pointercancel');

    expect([afterDelay, pressesOf(item).length]).toEqual([0, 0]);
  });

  it('should keep the press of mx-list-link-item until the release when a listener cancels the drag', async () => {
    const item = await mountItem('mx-list-link-item');
    const controller = new AbortController();
    onTestFinished(() => controller.abort());
    document.addEventListener('dragstart', (event) => event.preventDefault(), {
      signal: controller.signal,
    });

    await dragLinkOff(item);
    const moved = targetOf(item);
    await commands.pointerRelease();
    await nextFrame();

    expect([moved, targetOf(item)]).toEqual([1, 0]);
  });

  // safaridriver starts no native drag.
  it.skipIf(server.browser === 'safari')(
    'should remove the document’s listeners of mx-list-link-item’s press when the drag of its link starts',
    async () => {
      const item = await mountItem('mx-list-link-item');
      const watch = watchDocument();

      await dragLinkOff(item);

      expect([watch.added(), watch.aborted()]).toEqual([
        LISTENED,
        [true, true],
      ]);
    },
  );
});

describe('repo:RD-166 property 3: the drag’s listener', () => {
  it('should add no dragstart listener to the document for a press of mx-list-link-item and the drag of its link', async () => {
    const watch = watchDocument(['dragstart']);
    const item = await mountItem('mx-list-link-item');

    await dragLinkOff(item);

    expect(watch.added()).toEqual([]);
  });
});

describe('repo:RD-164 property 9: the document’s listeners', () => {
  it('should add no listener at construction', async () => {
    const watch = watchDocument();
    await mountItem('mx-list-button-item');

    expect(watch.added()).toEqual([]);
  });

  it('should listen in the capture phase from a pointer press until its release', async () => {
    const item = await mountItem('mx-list-button-item');
    const watch = watchDocument();
    await pointerPress(implementationOf(item));
    const during = [watch.added(), watch.aborted()];
    await commands.pointerRelease();

    expect([during, watch.aborted()]).toEqual([
      [LISTENED, [false, false]],
      [true, true],
    ]);
  });

  it('should remove the listeners when the item disconnects while pressed', async () => {
    const item = await mountItem('mx-list-button-item');
    const watch = watchDocument();
    await pointerPress(implementationOf(item));
    const during = watch.aborted();
    item.remove();

    expect([watch.added(), during, watch.aborted()]).toEqual([
      LISTENED,
      [false, false],
      [true, true],
    ]);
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
