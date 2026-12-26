import { useClickActivation } from '@ydinjs/core/controllers/useClickActivation.js';
import { useFormActivation } from '@ydinjs/core/controllers/useFormActivation.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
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
 * @attr {"filled"|"outlined"|"elevated"|"tonal"|"standard"} color - Visual
 * style variant. Without the attribute, `filled`. In a toolbar, without the
 * attribute or a button group's color, the toolbar's colors.
 * @attr {"xsmall"|"small"|"medium"|"large"|"xlarge"} size - Button size.
 * Without the attribute, `small`.
 * @attr {"round"|"square"} shape - Button shape. Without the attribute,
 * `round`.
 * @attr {"narrow"|"default"|"wide"} width - Container width style. Without the
 * attribute, `default`.
 * @attr {boolean} disabled - Disables interaction and form participation.
 *
 * @slot - Icon content.
 *
 * @csspart impl - Internal native button element.
 *
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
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
 * @event click - Fired when the button is activated. A disabled button fires
 *   none, also when its button group disables it. A `click` aimed at the
 *   element itself, a `<label>`'s or the page's `click()`, is replaced unless a
 *   listener has canceled it, so a capture listener above the element sees it
 *   and then its replacement.
 *   Enter in an `mx-text-field` of its form aims such a `click` at it too.
 */
export default class IconButton extends IconButtonConstructor {
  static override formAssociated = true;
  static override readonly observedAttributes: readonly string[] = ['hidden'];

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
    useClickActivation(this, target);
    useFormActivation(this, target);
  }
}

customElements.define('mx-icon-button', IconButton);

declare global {
  interface HTMLElementTagNameMap {
    'mx-icon-button': IconButton;
  }
}
