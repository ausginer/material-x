import { setAttribute } from '@ydinjs/core/attribute.js';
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
 * @attr {"filled"|"outlined"|"elevated"|"tonal"|"standard"} color - Visual
 * style variant. Without the attribute, `filled`. In a toolbar, without the
 * attribute or a button group's color, the toolbar's colors.
 * @attr {"xsmall"|"small"|"medium"|"large"|"xlarge"} size - Button size.
 * Without the attribute, `small`.
 * @attr {"round"|"square"} shape - Button shape. Without the attribute,
 * `round`.
 * @attr {"narrow"|"default"|"wide"} width - Container width style. Without the
 * attribute, `default`.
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
 * @cssstate focus-visible - The native link matches `:focus-visible`, which the
 * element itself never does.
 *
 * @cssprop --md-button-container-height - Overrides button height.
 * @cssprop --md-button-leading-space - Overrides start padding.
 * @cssprop --md-button-trailing-space - Overrides end padding.
 * @cssprop --md-button-icon-size - Overrides icon size.
 * @cssprop --md-button-icon-label-space - Overrides spacing between icon and
 * label.
 * @cssprop --md-button-label-text-line-height - Overrides label line height.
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

    const setLinkDisabled = useDisableableLinkable(this, anchor);
    // A disabled link has no `href` and no `tabindex`, so it can't take
    // focus. The tab stop that its parent gives it while it is disabled, or
    // gives back when it leaves that parent, is written when it is enabled.
    let isDisabled = false;
    let isTabStop = true;
    const writeTabStop = () => {
      setAttribute(anchor, 'tabindex', isTabStop ? null : '-1');
    };

    useButtonBehavior(
      this,
      anchor,
      root.querySelector<HTMLElement>('.ripple')!,
      (disabled) => {
        isDisabled = disabled;
        setLinkDisabled(disabled);

        if (!disabled) {
          writeTabStop();
        }
      },
      undefined,
      (tabStop) => {
        isTabStop = tabStop;

        if (!isDisabled) {
          writeTabStop();
        }
      },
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
