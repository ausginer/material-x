import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Linkable,
  useDisableableLinkable,
  useLinkable,
  type LinkableProps,
} from '@ydinjs/core/traits/linkable.js';
import type { EmptyObject, Simplify } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import {
  type ButtonCoreTraits,
  useButtonBehavior,
  useButtonCore,
  type ButtonSharedCSSProperties,
} from './ButtonCore.ts';
import {
  type Downloadable,
  type DownloadableProps,
  useDownloadable,
} from './downloadable.ts';
import {
  type IconButtonLike,
  type IconButtonProperties,
  useIconButtonCore,
} from './IconButtonCore.ts';
import linkIconButtonTemplate from './link-icon-button.tpl.html' with { type: 'html' };
import mainElevatedStyles from './styles/elevated/main.css.ts' with { type: 'css' };
import mainIconStyles from './styles/icon/main.css.ts' with { type: 'css' };
import mainOutlinedStyles from './styles/outlined/main.css.ts' with { type: 'css' };
import mainTextStyles from './styles/text/main.css.ts' with { type: 'css' };
import mainTonalStyles from './styles/tonal/main.css.ts' with { type: 'css' };

export type LinkIconButtonProperties = Simplify<
  IconButtonProperties & LinkableProps & DownloadableProps
>;
export type LinkIconButtonEvents = EmptyObject;
export type LinkIconButtonCSSProperties = ButtonSharedCSSProperties;

const LinkIconButtonConstructor: Composed<
  ControlledElementConstructor,
  [
    ...ButtonCoreTraits,
    typeof IconButtonLike,
    typeof Linkable,
    typeof Downloadable,
  ]
> = compose(ControlledElement);

/**
 * @tag mx-link-icon-button
 *
 * @summary Link icon buttons are icon buttons that navigate: an anchor drawn
 * as `mx-icon-button`.
 *
 * @attr {"outlined"|"elevated"|"tonal"|"standard"} color - Visual style
 * variant. Omit to use the default filled style.
 * @attr {"xsmall"|"medium"|"large"|"xlarge"} size - Button size. Omit to use
 * the default (small) size.
 * @attr {"round"|"square"} shape - Button shape. Omit to use round corners.
 * @attr {"wide"|"narrow"} width - Container width style.
 * @attr {boolean} disabled - Disables interaction and removes navigation.
 * @attr {string} href - Link destination URL. Without it, the element isn't a
 * link and isn't a tab stop.
 * @attr {string} target - Navigation target (for example `_blank`).
 * @attr {string} download - Downloads the destination instead of navigating
 * to it, under the value's file name when it has one.
 *
 * @slot - Icon content.
 *
 * @csspart impl - Internal native anchor element.
 *
 * @cssprop --md-button-container-height - Overrides button height.
 * @cssprop --md-button-leading-space - Overrides start padding.
 * @cssprop --md-button-trailing-space - Overrides end padding.
 * @cssprop --md-button-icon-size - Overrides icon size.
 * @cssprop --md-button-icon-label-space - Overrides spacing between icon and
 * label.
 * @cssprop --md-button-label-text-line-height - Overrides label line height.
 * @cssprop --md-button-press-duration - Overrides press transition duration.
 *   Under `prefers-reduced-motion: reduce`, the shape and the padding change
 *   at once, and the colours keep this duration.
 * @cssprop --md-button-press-easing - Overrides press transition easing.
 *
 * @event click - Fired when the link is activated.
 */
@withParts($ripple)
export default class LinkIconButton extends LinkIconButtonConstructor {
  constructor() {
    super();
    const root = useButtonCore(this, linkIconButtonTemplate, [
      mainElevatedStyles,
      mainOutlinedStyles,
      mainTextStyles,
      mainTonalStyles,
      mainIconStyles,
    ]);
    const anchor = root.querySelector<HTMLAnchorElement>('.host')!;
    useLinkable(this, anchor);
    useDownloadable(this, anchor);

    const setDisabled = useDisableableLinkable(this, anchor);

    useButtonBehavior(
      this,
      anchor,
      root.querySelector<HTMLElement>('.ripple')!,
      setDisabled,
    );

    useIconButtonCore(this);
  }
}

customElements.define('mx-link-icon-button', LinkIconButton);

declare global {
  interface HTMLElementTagNameMap {
    'mx-link-icon-button': LinkIconButton;
  }
}
