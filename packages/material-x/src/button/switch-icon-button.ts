import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import { useButtonCore } from './ButtonCore.ts';
import {
  type SwitchIconButtonCoreTraits,
  useIconButtonCore,
} from './IconButtonCore.ts';
import switchDefaultStyles from './styles/default/switch.css.ts' with { type: 'css' };
import mainElevatedStyles from './styles/elevated/main.css.ts' with { type: 'css' };
import switchElevatedStyles from './styles/elevated/switch.css.ts' with { type: 'css' };
import mainIconStyles from './styles/icon/main.css.ts' with { type: 'css' };
import switchIconStyles from './styles/icon/switch.css.ts' with { type: 'css' };
import mainOutlinedStyles from './styles/outlined/main.css.ts' with { type: 'css' };
import switchOutlinedStyles from './styles/outlined/switch.css.ts' with { type: 'css' };
import switchSizeStyles from './styles/size/switch.css.ts' with { type: 'css' };
import mainTonalStyles from './styles/tonal/main.css.ts' with { type: 'css' };
import switchTonalStyles from './styles/tonal/switch.css.ts' with { type: 'css' };
import switchIconButtonTemplate from './switch-icon-button.tpl.html' with { type: 'html' };
import { useSwitchBehavior } from './SwitchCore.ts';

const SwitchIconButtonConstructor: Composed<
  ControlledElementConstructor,
  SwitchIconButtonCoreTraits
> = compose(ControlledElement);

/**
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity and the `error` attribute sets its error display. Nothing
 * else changes either, a form reset included. Set `error` and `required`
 * rather than `aria-invalid` and `aria-required` on the host.
 *
 * @tag mx-switch-icon-button
 *
 * @summary Switch icon buttons expose icon-only button visuals with switch
 * semantics.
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
 * @attr {string} value - Submitted form value.
 * @attr {boolean} checked - Current switch checked state.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {boolean} error - Shows the error display: `:state(error)`, and the
 *   control announced as invalid. Material defines no error appearance for
 *   it, so it draws nothing.
 *   Set by the consumer only.
 * @attr {boolean} required - Announces the control as required. It doesn't
 *   change validity, block submission or make `:required` match.
 *
 * @slot - Icon content.
 *
 * @csspart impl - Internal native button with the switch role: the visual
 * container and the focus target.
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
 *   listener has cancelled it, so a capture listener above the element sees it
 *   and then its replacement.
 * @event invalid - Fired at the host when a validity check finds it invalid.
 *   It doesn't bubble and is cancelable.
 * @event input - Fired after `click` when the switch is activated. The switch
 * is controlled: activation doesn't change `checked`.
 * @event change - Fired after `input` when the switch is activated.
 */
@withParts($ripple)
export default class SwitchIconButton extends SwitchIconButtonConstructor {
  static override formAssociated = true;

  constructor() {
    super();
    const root = useButtonCore(this, switchIconButtonTemplate, [
      mainElevatedStyles,
      mainOutlinedStyles,
      mainTonalStyles,
      mainIconStyles,
      switchDefaultStyles,
      switchElevatedStyles,
      switchOutlinedStyles,
      switchSizeStyles,
      switchTonalStyles,
      switchIconStyles,
    ]);
    useSwitchBehavior(
      this,
      root.querySelector<HTMLButtonElement>('.host')!,
      root.querySelector<HTMLElement>('.ripple')!,
    );

    useIconButtonCore(this);
  }
}

customElements.define('mx-switch-icon-button', SwitchIconButton);

declare global {
  interface HTMLElementTagNameMap {
    'mx-switch-icon-button': SwitchIconButton;
  }
}
