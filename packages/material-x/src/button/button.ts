import { useClickActivation } from '@ydinjs/core/controllers/useClickActivation.js';
import { useFormActivation } from '@ydinjs/core/controllers/useFormActivation.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Nameable,
  useNameable,
  type NameableProps,
} from '@ydinjs/core/traits/nameable.js';
import { type Typeable, useTypeable } from '@ydinjs/core/traits/typeable.js';
import type { EmptyObject } from 'type-fest';
import buttonTemplate from './button.tpl.html' with { type: 'html' };
import {
  type ButtonCoreTraits,
  useButtonBehavior,
  type ButtonCoreProps,
  type ButtonSharedCSSProperties,
  useButtonCore,
} from './ButtonCore.ts';
import elevatedStyles from './styles/elevated/main.css.ts' with { type: 'css' };
import outlinedStyles from './styles/outlined/main.css.ts' with { type: 'css' };
import textStyles from './styles/text/main.css.ts' with { type: 'css' };
import tonalStyles from './styles/tonal/main.css.ts' with { type: 'css' };

export type ButtonProperties = ButtonCoreProps & NameableProps;
export type ButtonEvents = EmptyObject;
export type ButtonCSSProperties = ButtonSharedCSSProperties;

const ButtonConstructor: Composed<
  ControlledElementConstructor,
  [...ButtonCoreTraits, typeof Nameable, typeof Typeable]
> = compose(ControlledElement);
/**
 * @tag mx-button
 *
 * @summary Buttons communicate actions users can take in dialogs, forms, cards,
 * and toolbars.
 *
 * @attr {"filled"|"outlined"|"elevated"|"text"|"tonal"} color - Visual style
 * variant. Without the attribute, `filled`. In a toolbar, without the
 * attribute or a button group's color, the toolbar's colors.
 * @attr {"xsmall"|"small"|"medium"|"large"|"xlarge"} size - Button size.
 * Without the attribute, `small`.
 * @attr {"round"|"square"} shape - Button shape. Without the attribute,
 * `round`.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {string} name - Name submitted with form data.
 * @attr {"submit"|"button"|"reset"} type - Native button type. Defaults to
 *   `"submit"` when inside a form.
 *
 * @slot - Button label/content.
 * @slot icon - Leading icon content.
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
export default class Button extends ButtonConstructor {
  static override formAssociated = true;
  static override readonly observedAttributes: readonly string[] = ['hidden'];

  constructor() {
    super();
    const root = useButtonCore(this, buttonTemplate, [
      elevatedStyles,
      outlinedStyles,
      textStyles,
      tonalStyles,
    ]);
    const target = root.querySelector<HTMLButtonElement>('.host')!;
    useButtonBehavior(
      this,
      target,
      root.querySelector<HTMLElement>('.ripple')!,
    );
    useNameable(this, target);
    useTypeable(this, target);
    useClickActivation(this, target);
    useFormActivation(this, target);
  }
}

customElements.define('mx-button', Button);

declare global {
  interface HTMLElementTagNameMap {
    'mx-button': Button;
  }
}
