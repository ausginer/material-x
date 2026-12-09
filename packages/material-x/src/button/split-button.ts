import { Bool } from '@ydinjs/core/attribute.js';
import {
  transfer,
  useAttributes,
} from '@ydinjs/core/controllers/useAttributes.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { converters } from '@ydinjs/core/traits/attribute-traits.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { switchState, toggleState } from '@ydinjs/core/utils/DOM.js';
import type { Simplify } from 'type-fest';
import '../button-group/connected-button-group.ts';
import { useCore } from '../core/utils/useCore.ts';
import '../icon/icon.ts';
import './button.ts';
import {
  ButtonLike,
  type ButtonLikeTraits,
  type ButtonCoreProps,
  type ButtonSharedCSSProperties,
} from './ButtonCore.ts';
import './icon-button.ts';
import type {
  SplitButtonLike,
  SplitButtonLikeProps,
} from './split-button-like.ts';
import splitButtonTemplate from './split-button.tpl.html' with { type: 'html' };
import splitButtonStyles from './styles/split/main.css.ts' with { type: 'css' };

export type SplitButtonProperties = Simplify<
  ButtonCoreProps & SplitButtonLikeProps
>;
export type SplitButtonEvents = Readonly<{
  secondaryaction: Event;
}>;

export type SplitButtonCSSProperties = ButtonSharedCSSProperties;

const SplitButtonConstructor: Composed<
  ControlledElementConstructor,
  [...ButtonLikeTraits, typeof SplitButtonLike]
> = compose(ControlledElement);

/**
 * @tag mx-split-button
 *
 * @summary Split buttons combine a primary action with a secondary toggle
 * action.
 *
 * @attr {"outlined"|"elevated"|"text"|"tonal"} color - Visual style variant.
 * Omit to use the default filled style.
 * @attr {"xsmall"|"medium"|"large"|"xlarge"} size - Button size. Omit to use
 * the default (small) size.
 * @attr {"round"|"square"} shape - Button shape. Omit to use round corners.
 * @attr {boolean} disabled - Disables both actions.
 * @attr {boolean} open - Marks the trailing toggle as opened, and is its
 * expanded state.
 * @attr {string} secondarylabel - Accessible name of the trailing button.
 * Required.
 *
 * @slot - Primary action label/content.
 * @slot icon - Primary action leading icon content.
 *
 * @csspart impl - Internal button-group wrapper.
 * @csspart group - Internal button-group wrapper.
 * @csspart leading - Leading action button host.
 * @csspart trailing - Trailing toggle button host.
 * @csspart leading-impl - Re-exported leading internal control part.
 * @csspart trailing-impl - Re-exported trailing internal control part.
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
 * @event secondaryaction - Fired when the trailing action is activated.
 */
export default class SplitButton extends SplitButtonConstructor {
  static override formAssociated = true;

  constructor() {
    super();
    const root = useCore(this, [splitButtonTemplate], {}, [splitButtonStyles]);

    const trailing = root.querySelector('mx-icon-button')!;

    useEvents(
      this,
      {
        click: (event) => {
          event.stopPropagation();
          this.dispatchEvent(
            new Event('secondaryaction', { bubbles: true, composed: true }),
          );
        },
      },
      trailing,
    );

    const innards = internals(this);

    useAttributes(this, {
      open(_, newValue) {
        const open = Bool.from(newValue);
        toggleState(innards, 'open', open);
        trailing.setAttribute('aria-expanded', String(open));
      },
      secondarylabel: transfer(trailing, 'aria-label'),
      // The split button's per-size rules live behind `:host(:state(<size>))`,
      // as a group's do. `small` is the default and has no rules.
      size: (oldValue, newValue) => switchState(innards, oldValue, newValue),
    });

    const group = root.querySelector('mx-connected-button-group')!;

    useAttributes(
      this,
      Object.fromEntries(
        Object.keys(converters(ButtonLike)).map((attr) => [
          attr,
          transfer(group, attr),
        ]),
      ),
    );

    // The actions are in the shadow tree, where no fieldset reaches them. The
    // host's own `disabled` and a disabled fieldset's both call back here.
    useFormDisabled(this, (disabled) => {
      group.toggleAttribute('disabled', disabled);
    });
  }
}

customElements.define('mx-split-button', SplitButton);

declare global {
  interface HTMLElementTagNameMap {
    'mx-split-button': SplitButton;
  }
}
