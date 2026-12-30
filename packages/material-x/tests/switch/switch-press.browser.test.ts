/**
 * `repo:RD-165` properties 1, 3 and 7: what presses a switch, its press under
 * reduced motion and forced colours, and the other checkable controls, which
 * take no press. A row reads the target of the press value's newest
 * animation, which `Spring` makes for each change, from the host's
 * `getAnimations()`. A timer, such as the touch delay, is faked rather than
 * awaited.
 */
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/checkbox/checkbox.ts';
import '../../src/radio/radio.ts';
import type Switch from '../../src/switch/switch.ts';
import { nextFrame } from '../browser.ts';
import {
  centerOf,
  mountSwitch,
  pointerPress,
  pressesOf,
  pressValueOf,
  targetOf,
} from './switch-press.fixtures.ts';

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

function activatorOf(element: Switch): HTMLButtonElement {
  return element.shadowRoot!.querySelector<HTMLButtonElement>('#activator')!;
}

/** The running animations of the host's press value. */
function runningPressesOf(element: Element): Animation[] {
  return pressesOf(element).filter(({ playState }) => playState === 'running');
}

describe('repo:RD-165 property 3: a pointer', () => {
  it('should keep pressing while the pointer is off the switch, and end at its release there', async () => {
    const element = await mountSwitch();
    await pointerPress(element);
    const [x, y] = centerOf(element);
    await commands.pointerMove(x, y + 400, 3);

    expect(targetOf(element)).toBe(1);

    await commands.pointerRelease();

    expect(targetOf(element)).toBe(0);
  });

  it('should press the switch from its press target above the track', async () => {
    const element = await mountSwitch();
    const [x] = centerOf(element);
    await commands.pointerPress(x, element.getBoundingClientRect().top - 4);

    expect(targetOf(element)).toBe(1);
  });
});

describe('repo:RD-165 property 3: keys', () => {
  it('should press while Space is held, and end at its release', async () => {
    const element = await mountSwitch();
    element.focus();
    await userEvent.keyboard('{Space>}');

    expect(targetOf(element)).toBe(1);

    await userEvent.keyboard('{/Space}');

    expect(targetOf(element)).toBe(0);
  });

  it('should end the press when the switch loses focus while Space is held', async () => {
    const element = await mountSwitch();
    element.focus();
    await userEvent.keyboard('{Space>}');
    onTestFinished(async () => {
      await userEvent.keyboard('{/Space}');
    });
    element.blur();

    expect(targetOf(element)).toBe(0);
  });

  it('should end the press when the switch is disabled while Space is held', async () => {
    const element = await mountSwitch();
    element.focus();
    await userEvent.keyboard('{Space>}');
    onTestFinished(async () => {
      await userEvent.keyboard('{/Space}');
    });
    element.disabled = true;
    await nextFrame();

    expect(targetOf(element)).toBe(0);
  });

  it('should not press while Space is held after its keydown was canceled (#1311)', async () => {
    const element = await mountSwitch();
    element.addEventListener('keydown', (event) => event.preventDefault(), {
      capture: true,
    });
    element.focus();
    await userEvent.keyboard('{Space>}');
    onTestFinished(async () => {
      await userEvent.keyboard('{/Space}');
    });

    expect(pressesOf(element)).toEqual([]);
  });

  it('should not press by Enter', async () => {
    const element = await mountSwitch();
    element.focus();
    await userEvent.keyboard('{Enter>}');
    onTestFinished(async () => {
      await userEvent.keyboard('{/Enter}');
    });

    expect(pressesOf(element)).toEqual([]);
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

describe('repo:RD-165 property 3: a touch', () => {
  it('should press at the ripple’s delay of a held touch, and end at its release', async () => {
    const element = await mountSwitch();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(activatorOf(element), 'pointerdown');
    vi.advanceTimersByTime(149);

    expect(targetOf(element)).toBeNull();

    vi.advanceTimersByTime(1);

    expect(targetOf(element)).toBe(1);

    touch(document, 'pointerup');

    expect(targetOf(element)).toBe(0);
  });

  it('should start and end the press at once for a touch released before the delay', async () => {
    const element = await mountSwitch();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(activatorOf(element), 'pointerdown');
    vi.advanceTimersByTime(100);
    touch(document, 'pointerup');
    const press = pressesOf(element).at(-1)!;
    const values = [0, 50, 150].map((ms) => {
      press.pause();
      press.currentTime = ms;

      return pressValueOf(element);
    });

    expect([targetOf(element), values]).toEqual([0, [0, 0, 0]]);
  });

  it('should not press for a touch that the browser cancels during the delay', async () => {
    const element = await mountSwitch();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(activatorOf(element), 'pointerdown');
    vi.advanceTimersByTime(100);
    touch(document, 'pointercancel');
    vi.advanceTimersByTime(100);

    expect(pressesOf(element)).toEqual([]);
  });
});

describe('repo:RD-165 property 3: disabled and disconnected', () => {
  /** Disables the switch by its own `disabled` or by its fieldset's. */
  const DISABLERS = [
    [
      'its own disabled',
      (element: Switch) => {
        element.disabled = true;
      },
    ],
    [
      'a fieldset’s',
      (element: Switch) => {
        element.parentElement!.toggleAttribute('disabled', true);
      },
    ],
  ] as const;

  it.each(DISABLERS)(
    'should not press a switch disabled by %s, by a pointer or by Space',
    async (_, disable) => {
      const element = await mountSwitch({
        parent: document.createElement('fieldset'),
      });
      disable(element);
      await nextFrame();
      await pointerPress(element);
      await commands.pointerRelease();
      // A disabled switch takes no focus, so no key reaches it from the
      // keyboard. Its `keydown` is dispatched, to show that the press refuses
      // it too.
      element.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
      );

      expect(pressesOf(element)).toEqual([]);
    },
  );

  it.each(DISABLERS)(
    'should end the press when the switch is disabled by %s while a pointer presses it',
    async (_, disable) => {
      const element = await mountSwitch({
        parent: document.createElement('fieldset'),
      });
      await pointerPress(element);

      expect(targetOf(element)).toBe(1);

      disable(element);
      await nextFrame();

      expect(targetOf(element)).toBe(0);
    },
  );

  it('should be at rest, with no running animation, when it connects again after a removal while pressed', async () => {
    const element = await mountSwitch();
    await pointerPress(element);
    element.remove();
    document.body.append(element);

    expect([pressValueOf(element), runningPressesOf(element)]).toEqual([0, []]);
  });
});

describe(
  'repo:RD-165 property 3: forced colours',
  { tags: ['playwright'] },
  () => {
    it('should press under forced colours', async () => {
      await commands.emulateForcedColors(true);
      const element = await mountSwitch();
      await pointerPress(element);

      expect(targetOf(element)).toBe(1);
    });
  },
);

describe('repo:RD-165 property 7: reduced motion', () => {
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
    const element = await mountSwitch();
    await pointerPress(element);

    expect([pressValueOf(element), runningPressesOf(element)]).toEqual([1, []]);
  });
});

describe('repo:RD-165 property 1: the other checkable controls', () => {
  it.each(['mx-checkbox', 'mx-radio'] as const)(
    'should start no press animation on %s, by a pointer or by Space',
    async (tag) => {
      const element = document.createElement(tag);
      element.setAttribute('aria-label', 'Option');
      document.body.append(element);
      await nextFrame();
      await commands.pointerPress(...centerOf(element));
      await commands.pointerRelease();
      element.focus();
      await userEvent.keyboard('{Space>}');
      const animations = pressesOf(element);
      await userEvent.keyboard('{/Space}');

      expect(animations).toEqual([]);
    },
  );
});
