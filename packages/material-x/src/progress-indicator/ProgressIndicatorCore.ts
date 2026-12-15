import { Bool, Num } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useCore } from '../core/utils/useCore.ts';
import './progress-indicator.runtime.ts';

/**
 * Compose's `WavyProgressIndicatorDefaults.indicatorAmplitude`: the wave is
 * flat at a progress of 0.1 or less, and of 0.95 or more.
 */
const WAVE_START = 0.1;
const WAVE_END = 0.95;

/**
 * Gives a progress indicator its shadow root, with the `progressbar` role.
 *
 * @returns The host's shadow root.
 */
export function useProgressIndicatorCore(
  host: ControlledElement,
  template: HTMLTemplateElement,
  styles: ReadonlyArray<CSSStyleSheet | string>,
): ShadowRoot {
  return useCore(host, [template], { role: 'progressbar' }, styles);
}

/** An infinite CSS animation's part, by its index in a list of parts, its name and its current time. */
export type LoopTime = readonly [
  part: number,
  name: string,
  time: CSSNumberish | null,
];

/**
 * The current time of each infinite CSS animation that `parts` run, the
 * nodes of a declarative root that the element's root is about to replace.
 * Read before the element attaches its root: the attachment removes the
 * nodes, and their animations with them.
 */
export function readLoopTimes(
  parts: ReadonlyArray<Element | null | undefined>,
): LoopTime[] {
  return parts.flatMap(
    (part, index) =>
      part
        ?.getAnimations()
        .filter(
          (animation): animation is CSSAnimation =>
            animation instanceof CSSAnimation &&
            animation.effect!.getTiming().iterations === Infinity,
        )
        .map(({ animationName, currentTime }): LoopTime => [
          index,
          animationName,
          currentTime,
        ]) ?? [],
  );
}

/**
 * Gives each animation of `loops` its time again, on the animation of the
 * same name that the node taking its part's place runs, so that an upgrade
 * doesn't start the loops again from 0 (`repo:RD-175` property 3). It waits
 * for a microtask: the upgrade's attribute and connection callbacks run after
 * the constructor and set the states that start the animations.
 */
export function restoreLoopTimes(
  loops: readonly LoopTime[],
  parts: readonly Element[],
): void {
  if (loops.length === 0) {
    return;
  }

  queueMicrotask(() => {
    for (const [part, name, time] of loops) {
      for (const animation of parts[part]!.getAnimations()) {
        if (
          animation instanceof CSSAnimation &&
          animation.animationName === name
        ) {
          animation.currentTime = time;
        }
      }
    }
  });
}

/**
 * Connects a progress indicator's `value`, `max` and `wavy` to its role's
 * values, its states, and the progress that its drawing reads.
 *
 * The drawing is the template's `.indicator`, which takes the progress as
 * `--_progress-indicator-progress`. The states are `indeterminate`, `wavy`,
 * and `flat-wave` for a determinate progress whose wave is flat.
 */
export function useProgressIndicatorBehavior(
  host: ControlledElement,
  drawing: HTMLElement,
): void {
  const innards = internals(host);

  const update = () => {
    const value = Num.from(host.getAttribute('value'));
    const max = Num.from(host.getAttribute('max')) ?? 1;
    const indeterminate = value === null;
    const progress = indeterminate ? 0 : Math.min(Math.max(value / max, 0), 1);

    innards.ariaValueNow = indeterminate ? null : String(value);
    innards.ariaValueMin = indeterminate ? null : '0';
    innards.ariaValueMax = indeterminate ? null : String(max);
    toggleState(innards, 'indeterminate', indeterminate);
    toggleState(
      innards,
      'flat-wave',
      !indeterminate && (progress <= WAVE_START || progress >= WAVE_END),
    );

    if (indeterminate) {
      drawing.style.removeProperty('--_progress-indicator-progress');
    } else {
      drawing.style.setProperty(
        '--_progress-indicator-progress',
        String(progress),
      );
    }
  };

  update();

  useAttributes(host, {
    value: update,
    max: update,
    wavy: (_, newValue) => toggleState(innards, 'wavy', Bool.from(newValue)),
  });
}
