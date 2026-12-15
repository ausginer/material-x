import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import template from './linear-progress-indicator.tpl.html' with { type: 'html' };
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
import './linear-progress-indicator.runtime.ts';
import linearStyles from './styles/linear/main.css.ts' with { type: 'css' };

export type LinearProgressIndicatorProperties =
  Readonly<ProgressIndicatorLikeProps>;
export type LinearProgressIndicatorEvents = EmptyObject;
export type LinearProgressIndicatorCSSProperties = Readonly<{
  '--md-progress-indicator-color'?: string;
  '--md-progress-indicator-track-color'?: string;
}>;

const LinearProgressIndicatorConstructor: Composed<
  ControlledElementConstructor,
  [typeof ProgressIndicatorLike]
> = compose(ControlledElement);

/**
 * Set `value`, and optionally `max`, for a process whose progress is known: the
 * line runs to `value / max` of the track. Without `value`, the indicator is
 * indeterminate and its lines run along the track. For a short wait whose
 * progress isn't known, use a loading indicator instead.
 *
 * The indicator is a `progressbar`, with the `value` and `max` as its values
 * while determinate. It has no name of its own: name it with `aria-label` or
 * `aria-labelledby`. The indicator isn't a live region and doesn't set
 * `aria-busy`: set `aria-busy` on the region that is loading. It adds no tab
 * stop.
 *
 * The indicator is a block that fills its container's inline size, up to
 * 3840px. Set its `inline-size` to change it.
 *
 * Under `prefers-reduced-motion: reduce`, a change of the value or of the wave
 * takes no time and the wave doesn't travel. The indeterminate lines keep
 * their motion.
 *
 * @tag mx-linear-progress-indicator
 *
 * @summary Linear progress indicators show the progress of a process, or that
 * it is running, as a line along a track.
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
 * and the stop indicator's color.
 * @cssprop --md-progress-indicator-track-color - Overrides the track's color.
 */
export default class LinearProgressIndicator extends LinearProgressIndicatorConstructor {
  constructor() {
    super();
    // A prerendered element's declarative root, whose loops carry on in the
    // root that replaces it.
    const loops = readLoopTimes([this.shadowRoot?.querySelector('.indicator')]);
    const root = useProgressIndicatorCore(this, template, [linearStyles]);
    const indicator = root.querySelector<HTMLElement>('.indicator')!;
    restoreLoopTimes(loops, [indicator]);
    useProgressIndicatorBehavior(this, indicator);
  }
}

customElements.define('mx-linear-progress-indicator', LinearProgressIndicator);

declare global {
  interface HTMLElementTagNameMap {
    'mx-linear-progress-indicator': LinearProgressIndicator;
  }
}
