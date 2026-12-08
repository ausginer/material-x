import { useFormActivation } from '@ydinjs/core/controllers/useFormActivation.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import { useButtonCore, useButtonBehavior } from './ButtonCore.ts';
import iconButtonTemplate from './icon-button.tpl.html' with { type: 'html' };
import {
  type IconButtonCoreTraits,
  useIconButtonCore,
} from './IconButtonCore.ts';
import mainElevatedStyles from './styles/elevated/main.css.ts' with { type: 'css' };
import mainIconStyles from './styles/icon/main.css.ts' with { type: 'css' };
import mainOutlinedStyles from './styles/outlined/main.css.ts' with { type: 'css' };
import mainTextStyles from './styles/text/main.css.ts' with { type: 'css' };
import mainTonalStyles from './styles/tonal/main.css.ts' with { type: 'css' };

const IconButtonConstructor: Composed<
  ControlledElementConstructor,
  IconButtonCoreTraits
> = compose(ControlledElement);

/**
 * @tag mx-icon-button
 *
 * @summary Icon buttons communicate compact actions with icon-only content.
 *
 * @attr {"outlined"|"elevated"|"tonal"|"standard"} color - Visual style
 * variant. Omit to use the default filled style.
 * @attr {"xsmall"|"medium"|"large"|"xlarge"} size - Button size. Omit to use
 * the default (small) size.
 * @attr {"round"|"square"} shape - Button shape. Omit to use round corners.
 * @attr {"wide"|"narrow"} width - Container width style.
 * @attr {boolean} disabled - Disables interaction and form participation.
 *
 * @slot - Icon content.
 *
 * @csspart impl - Internal native button element.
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
 * @event click - Fired when the button is activated.
 */
@withParts($ripple)
export default class IconButton extends IconButtonConstructor {
  static override formAssociated = true;

  constructor() {
    super();
    const root = useButtonCore(this, iconButtonTemplate, [
      mainElevatedStyles,
      mainOutlinedStyles,
      mainTextStyles,
      mainTonalStyles,
      mainIconStyles,
    ]);
    const target = root.querySelector<HTMLButtonElement>('.host')!;
    useButtonBehavior(
      this,
      target,
      root.querySelector<HTMLElement>('.ripple')!,
    );
    useIconButtonCore(this);
    useFormActivation(this);
  }
}

customElements.define('mx-icon-button', IconButton);

declare global {
  interface HTMLElementTagNameMap {
    'mx-icon-button': IconButton;
  }
}
