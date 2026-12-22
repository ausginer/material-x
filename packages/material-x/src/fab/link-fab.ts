import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Linkable,
  useLinkable,
  type LinkableProps,
} from '@ydinjs/core/traits/linkable.js';
import type { EmptyObject } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import type { FocusForwarding } from '../core/traits/focus-forwarding.ts';
import type { FABLike, FABLikeProps } from './fab-like.ts';
import { useFABBehavior, useFABCore } from './FABCore.ts';
import template from './link-fab.tpl.html' with { type: 'html' };
import linkStyles from './styles/link/main.css.ts' with { type: 'css' };

export type LinkFABProperties = Readonly<FABLikeProps & LinkableProps>;
export type LinkFABEvents = EmptyObject;
export type { FABCSSProperties as LinkFABCSSProperties } from './FABCore.ts';

const LinkFABConstructor: Composed<
  ControlledElementConstructor,
  [typeof FABLike, typeof Linkable, typeof FocusForwarding]
> = compose(ControlledElement);

/**
 * @tag mx-link-fab
 *
 * @summary Link FABs are floating action buttons that navigate: an anchor
 * drawn as `mx-fab`.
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
 * @attr {string} href - Link destination URL. Without it, the element isn't a
 * link and isn't a tab stop.
 * @attr {string} target - Navigation target (for example `_blank`).
 *
 * @slot - The label. It is visible only while `extended` is `open`, and it
 * names the FAB in each form when the page gives no other name.
 * @slot icon - Leading icon content.
 *
 * @csspart impl - Internal native anchor element.
 *
 * @cssstate focus-visible - The native link matches `:focus-visible`, which the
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
 * @event click - Fired when the link is activated.
 */
@withParts($ripple)
export default class LinkFAB extends LinkFABConstructor {
  constructor() {
    super();
    const root = useFABCore(this, template, [linkStyles]);
    const anchor = root.querySelector<HTMLAnchorElement>('.host')!;
    useFABBehavior(this, anchor, root.querySelector<HTMLElement>('.ripple')!);
    useLinkable(this, anchor);
  }
}

customElements.define('mx-link-fab', LinkFAB);

declare global {
  interface HTMLElementTagNameMap {
    'mx-link-fab': LinkFAB;
  }
}
