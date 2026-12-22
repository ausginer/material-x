import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import buttonGroupTemplate from './button-group.tpl.html' with { type: 'html' };
import {
  type ButtonGroupCoreTraits,
  useButtonGroupCore,
  useButtonGroupMembers,
  type ButtonGroupCoreCSSProperties,
  type ButtonGroupCoreEvents,
  type ButtonGroupCoreProps,
} from './ButtonGroupCore.ts';
import standardStyles from './styles/standard/main.css.ts' with { type: 'css' };

export type ButtonGroupProperties = ButtonGroupCoreProps;
export type ButtonGroupEvents = ButtonGroupCoreEvents;
export type ButtonGroupCSSProperties = ButtonGroupCoreCSSProperties;

const ButtonGroupConstructor: Composed<
  ControlledElementConstructor,
  ButtonGroupCoreTraits
> = compose(ControlledElement);

/**
 * @tag mx-button-group
 *
 * @summary Button groups arrange buttons in a single row with shared visual
 * context.
 *
 * @attr {"filled"|"outlined"|"elevated"|"text"|"tonal"} color - Shared color
 * variant for child buttons. Without the attribute, `filled`.
 * @attr {"xsmall"|"small"|"medium"|"large"|"xlarge"} size - Shared size for
 * child buttons. Without the attribute, `small`.
 * @attr {"round"|"square"} shape - Shared shape for child buttons. Without
 * the attribute, `round`.
 * @attr {boolean} disabled - Group disabled state.
 *
 * @slot - Button elements.
 *
 * @cssprop --md-button-group-between-space - Overrides spacing between buttons.
 * @cssprop --md-button-group-interaction-width-multiplier - Overrides active
 * overlap width factor.
 * @cssprop --md-button-group-inner-corner-size - Overrides inner corner radius.
 */
export default class ButtonGroup extends ButtonGroupConstructor {
  constructor() {
    super();
    const root = useButtonGroupCore(
      this,
      buttonGroupTemplate,
      { role: 'group' },
      [standardStyles],
    );

    // Tells each member whether its neighbours are pressed, and the member
    // moves its own sides (`repo:RD-156` property 5).
    const settle = () => {
      const current = members.get();
      const isPressed = (index: number) =>
        !!current[index] && members.actionsOf(current[index]).isPressed();

      current.forEach((member, index) => {
        members.giveTo(member, {
          pressedBefore: isPressed(index - 1),
          pressedAfter: isPressed(index + 1),
        });
      });
    };

    const members = useButtonGroupMembers(this, root.querySelector('slot')!, {
      update: settle,
      change: settle,
    });
  }
}

customElements.define('mx-button-group', ButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    'mx-button-group': ButtonGroup;
  }
}
