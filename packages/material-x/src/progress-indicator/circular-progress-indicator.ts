import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import template from './circular-progress-indicator.tpl.html' with { type: 'html' };
import './circular-progress-indicator.runtime.ts';
import { useArcShape } from './hooks/useArcShape.ts';
import type {
  ProgressIndicatorLike,
  ProgressIndicatorLikeProps,
} from './progress-indicator-like.ts';
import {
  readLoopTimes,
  restoreLoopTimes,
  useProgressIndicatorBehavior,
  useProgressIndicatorCore,
} from './ProgressIndicatorCore.ts';
import circularStyles from './styles/circular/main.css.ts' with { type: 'css' };

export type CircularProgressIndicatorProperties =
  Readonly<ProgressIndicatorLikeProps>;
export type CircularProgressIndicatorEvents = EmptyObject;
export type CircularProgressIndicatorCSSProperties = Readonly<{
  '--md-progress-indicator-color'?: string;
  '--md-progress-indicator-track-color'?: string;
}>;

/** The nodes of the root that run the infinite animations. */
const LOOPING_PARTS = ['.indicator', 'g', '.arc'];

const CircularProgressIndicatorConstructor: Composed<
  ControlledElementConstructor,
  [typeof ProgressIndicatorLike]
> = compose(ControlledElement);

/**
 * Set `value`, and optionally `max`, for a process whose progress is known: the
 * arc runs clockwise from 12 o'clock for `value / max` of the circle. Without
 * `value`, the indicator is indeterminate and its arc turns, growing and
 * shrinking. For a short wait whose progress isn't known, use a loading
 * indicator instead.
 *
 * The indicator is a `progressbar`, with the `value` and `max` as its values
 * while determinate. It has no name of its own: name it with `aria-label` or
 * `aria-labelledby`. The indicator isn't a live region and doesn't set
 * `aria-busy`: set `aria-busy` on the region that is loading. It adds no tab
 * stop.
 *
 * The indicator is a square inline box, 40px, or 48px with `wavy`. Set its
 * `inline-size` and `block-size` to the same length to resize it: the drawing,
 * its stroke included, scales with the box.
 *
 * Under `prefers-reduced-motion: reduce`, a change of the value or of the wave
 * takes no time, the wave doesn't travel, and the indeterminate arc turns and
 * grows without its quarter-turn spins.
 *
 * @tag mx-circular-progress-indicator
 *
 * @summary Circular progress indicators show the progress of a process, or
 * that it is running, as an arc along a circle.
 *
 * @attr {number} value - The progress, from 0 to `max`. Omit it for an
 * indeterminate indicator.
 * @attr {number} max - The value of a complete process. Omit it for 1.
 * @attr {boolean} wavy - Draws the active indicator as a wave.
 *
 * @cssstate indeterminate - The indicator has no `value`.
 * @cssstate wavy - The `wavy` attribute is present.
 * @cssstate flat-wave - The indicator is determinate, and its progress is 0.1
 * or less, or 0.95 or more, where the wave is flat.
 *
 * @cssprop --md-progress-indicator-color - Overrides the active indicator's
 * color.
 * @cssprop --md-progress-indicator-track-color - Overrides the track's color.
 * A flat indicator without `value` draws no track.
 */
export default class CircularProgressIndicator extends CircularProgressIndicatorConstructor {
  constructor() {
    super();
    // A prerendered element's declarative root, whose loops carry on in the
    // root that replaces it.
    const declarative = this.shadowRoot;
    const loops = readLoopTimes(
      LOOPING_PARTS.map((selector) => declarative?.querySelector(selector)),
    );
    const root = useProgressIndicatorCore(this, template, [circularStyles]);
    restoreLoopTimes(
      loops,
      LOOPING_PARTS.map((selector) => root.querySelector(selector)!),
    );
    useProgressIndicatorBehavior(
      this,
      root.querySelector<HTMLElement>('.indicator')!,
    );

    const [grow, shrink] = root.querySelectorAll('animate');
    const update = useArcShape(
      this,
      root.querySelector('.arc')!,
      grow!,
      shrink!,
    );

    useAttributes(this, {
      value: () => update(false),
      max: () => update(false),
      wavy: () => update(true),
    });
  }
}

customElements.define(
  'mx-circular-progress-indicator',
  CircularProgressIndicator,
);

declare global {
  interface HTMLElementTagNameMap {
    'mx-circular-progress-indicator': CircularProgressIndicator;
  }
}
