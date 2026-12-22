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
  type ButtonCoreProps,
  type ButtonSharedCSSProperties,
  useButtonCore,
} from './ButtonCore.ts';
import linkButtonTemplate from './link-button.tpl.html' with { type: 'html' };
import mainElevatedStyles from './styles/elevated/main.css.ts' with { type: 'css' };
import mainOutlinedStyles from './styles/outlined/main.css.ts' with { type: 'css' };
import mainTextStyles from './styles/text/main.css.ts' with { type: 'css' };
import mainTonalStyles from './styles/tonal/main.css.ts' with { type: 'css' };

export type LinkButtonProps = Simplify<ButtonCoreProps & LinkableProps>;
export type LinkButtonEvents = EmptyObject;
export type LinkButtonCSSProperties = ButtonSharedCSSProperties;

const LinkButtonConstructor: Composed<
  ControlledElementConstructor,
  [...ButtonCoreTraits, typeof Linkable]
> = compose(ControlledElement);

/**
 * @tag mx-link-button
 *
 * @summary Link buttons render as anchors for navigation actions with button
 * styling.
 *
 * @attr {"filled"|"outlined"|"elevated"|"text"|"tonal"} color - Visual style
 * variant. Without the attribute, `filled`. In a toolbar, without the
 * attribute or a button group's color, the toolbar's colors.
 * @attr {"xsmall"|"small"|"medium"|"large"|"xlarge"} size - Button size.
 * Without the attribute, `small`.
 * @attr {"round"|"square"} shape - Button shape. Without the attribute,
 * `round`.
 * @attr {boolean} disabled - Disables interaction and removes navigation.
 * @attr {string} href - Link destination URL.
 * @attr {string} target - Navigation target (for example `_blank`).
 *
 * @slot - Button label/content.
 * @slot icon - Leading icon content.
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
 * @event click - Fired when the link button is activated.
 */
@withParts($ripple)
export default class LinkButton extends LinkButtonConstructor {
  constructor() {
    super();
    const root = useButtonCore(this, linkButtonTemplate, [
      mainElevatedStyles,
      mainOutlinedStyles,
      mainTextStyles,
      mainTonalStyles,
    ]);
    const anchor = root.querySelector<HTMLAnchorElement>('.host')!;
    useLinkable(this, anchor);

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
  }
}

customElements.define('mx-link-button', LinkButton);

declare global {
  interface HTMLElementTagNameMap {
    'mx-link-button': LinkButton;
  }
}
