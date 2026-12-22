import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import type { EmptyObject } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import type { FocusForwarding } from '../core/traits/focus-forwarding.ts';
import type { FABLike, FABLikeProps } from './fab-like.ts';
import template from './fab.tpl.html' with { type: 'html' };
import { useFABBehavior, useFABCore } from './FABCore.ts';

export type { FABColor, FABExtended, FABSize } from './fab-like.ts';

export type FABProperties = Readonly<FABLikeProps & DisableableProps>;
export type FABEvents = EmptyObject;
export type { FABCSSProperties } from './FABCore.ts';

const FABConstructor: Composed<
  ControlledElementConstructor,
  [typeof FABLike, typeof Disableable, typeof FocusForwarding]
> = compose(ControlledElement);

/**
 * @tag mx-fab
 *
 * @summary Floating action buttons represent a promoted primary action.
 *
 * @attr {"regular"|"medium"|"large"} size - Container size. Without the
 * attribute, `regular`.
 * @attr {"tertiary"|"primary"|"secondary"} color - Color variant. Without the
 * attribute, `tertiary`. In a floating toolbar's `fab` slot, without the
 * attribute or `tonal`, the toolbar's FAB colors.
 * @attr {"none"|"open"|"closed"} extended - Extended form: `none` draws a FAB
 * with its icon alone, `open` an extended FAB with its label, and `closed` an
 * extended FAB with its label hidden. Without the attribute, `none`.
 * @attr {boolean} tonal - Enables tonal style.
 * @attr {boolean} disabled - Disables interaction and form participation.
 *
 * @slot - The label. It is visible only while `extended` is `open`, and it
 * names the FAB in each form when the page gives no other name.
 * @slot icon - Leading icon content.
 *
 * @csspart impl - Internal native button element.
 *
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
 * element itself never does.
 *
 * @cssprop --md-fab-container-height - Overrides container height.
 * @cssprop --md-fab-container-width - Overrides container width.
 * @cssprop --md-fab-icon-size - Overrides icon size.
 * @cssprop --md-fab-icon-label-space - Overrides icon and label spacing.
 * @cssprop --md-fab-unfold-duration - Overrides unfold transition duration.
 *   Under `prefers-reduced-motion: reduce`, the unfolding and the elevation
 *   change at once, and the label's fade keeps this duration.
 * @cssprop --md-fab-unfold-easing - Overrides unfold transition easing.
 * @cssprop --md-fab-level - Overrides default elevation level.
 * @cssprop --md-fab-hover-level - Overrides hovered elevation level.
 *
 * @event click - Fired when the FAB is activated.
 */
@withParts($ripple)
export default class FAB extends FABConstructor {
  static override formAssociated = true;

  constructor() {
    super();
    const root = useFABCore(this, template);
    const target = root.querySelector<HTMLButtonElement>('.host')!;
    useFABBehavior(this, target, root.querySelector<HTMLElement>('.ripple')!);
    // Its own `disabled` and a disabled fieldset's both call back here.
    useFormDisabled(this, (disabled) => {
      target.disabled = disabled;
    });
  }
}

customElements.define('mx-fab', FAB);

declare global {
  interface HTMLElementTagNameMap {
    'mx-fab': FAB;
  }
}
