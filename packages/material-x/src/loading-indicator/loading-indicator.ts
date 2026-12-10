import { Bool } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { useCore } from '../core/utils/useCore.ts';
import type {
  LoadingIndicatorLike,
  LoadingIndicatorLikeProps,
} from './loading-indicator-like.ts';
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };

export type LoadingIndicatorProperties = Readonly<LoadingIndicatorLikeProps>;
export type LoadingIndicatorEvents = EmptyObject;
export type LoadingIndicatorCSSProperties = Readonly<{
  '--md-loading-indicator-color'?: string;
  '--md-loading-indicator-container-color'?: string;
}>;

const LoadingIndicatorConstructor: Composed<
  ControlledElementConstructor,
  [typeof LoadingIndicatorLike]
> = compose(ControlledElement);

/**
 * The shape morphs through seven shapes while it turns. For a wait longer
 * than about five seconds, or one whose progress is known, use a progress
 * indicator instead.
 *
 * The indicator is a `progressbar` with no value. It has no name of its own:
 * name it with `aria-label` or `aria-labelledby`. The indicator isn't a live region
 * and doesn't set `aria-busy`: set `aria-busy` on the region that is loading.
 * It adds no tab stop.
 *
 * The indicator is 48px square. Set its `inline-size` and `block-size` to
 * size it, keeping the box square, and the drawing scales with the box.
 *
 * Under `prefers-reduced-motion: reduce`, the shape stops morphing and
 * pulsing, and only turns slowly.
 *
 * @tag mx-loading-indicator
 *
 * @summary Loading indicators show that content is loading or a process is
 * running, when the wait is short and its progress isn't known.
 *
 * @attr {boolean} contained - Draws the shape on a circular container.
 *
 * @cssprop --md-loading-indicator-color - Overrides the shape's color.
 * @cssprop --md-loading-indicator-container-color - Overrides the container's
 * color.
 */
export default class LoadingIndicator extends LoadingIndicatorConstructor {
  constructor() {
    super();
    useCore(this, [], { role: 'progressbar' }, [defaultStyles]);

    const innards = internals(this);

    useAttributes(this, {
      contained: (_, newValue) =>
        toggleState(innards, 'contained', Bool.from(newValue)),
    });
  }
}

customElements.define('mx-loading-indicator', LoadingIndicator);

declare global {
  interface HTMLElementTagNameMap {
    'mx-loading-indicator': LoadingIndicator;
  }
}
