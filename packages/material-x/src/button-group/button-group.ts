import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Spring } from '@ydinjs/core/utils/spring.js';
import { nativeElements } from '../core/utils/nativeElements.ts';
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

/** A member's springs of its neighbours' presses, and their targets. */
type Squeeze = {
  readonly before: Spring;
  readonly after: Spring;
  isBefore: boolean;
  isAfter: boolean;
};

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

    // Each member's press, and the presses that its neighbours give it, as
    // its `--_squeeze-before` and `--_squeeze-after` springs move them
    // (`repo:RD-156` property 5). The springs move the member's native
    // element, which has a box where the member's host has none
    // (`repo:RD-168` property 3).
    const pressed = new Set<ControlledElement>();
    const squeezes = new Map<ControlledElement, Squeeze>();

    const squeeze = (member: ControlledElement): Squeeze => {
      let entry = squeezes.get(member);

      if (!entry) {
        const element = nativeElements.get(member)!;
        entry = {
          before: new Spring(
            element,
            '--_squeeze-before',
            '--_press-stiffness',
            '--_press-damping',
          ),
          after: new Spring(
            element,
            '--_squeeze-after',
            '--_press-stiffness',
            '--_press-damping',
          ),
          isBefore: false,
          isAfter: false,
        };
        squeezes.set(member, entry);
      }

      return entry;
    };

    // Moves each member's squeezes to the presses of its neighbours. A
    // member that left the group comes to rest at once.
    const settle = (members: readonly ControlledElement[]) => {
      for (const [member, entry] of squeezes) {
        if (!members.includes(member)) {
          entry.before.set(0);
          entry.after.set(0);
          squeezes.delete(member);
        }
      }

      for (const member of pressed) {
        if (!members.includes(member)) {
          pressed.delete(member);
        }
      }

      members.forEach((member, index) => {
        const before = members[index - 1];
        const after = members[index + 1];
        const isBefore = before !== undefined && pressed.has(before);
        const isAfter = after !== undefined && pressed.has(after);

        if (!isBefore && !isAfter && !squeezes.has(member)) {
          return;
        }

        const entry = squeeze(member);

        if (entry.isBefore !== isBefore) {
          entry.isBefore = isBefore;
          entry.before.to(isBefore ? 1 : 0);
        }

        if (entry.isAfter !== isAfter) {
          entry.isAfter = isAfter;
          entry.after.to(isAfter ? 1 : 0);
        }
      });
    };

    const getMembers = useButtonGroupMembers(
      this,
      root.querySelector('slot')!,
      (members) => settle(members),
      undefined,
      (member, isPressed) => {
        if (isPressed) {
          pressed.add(member);
        } else {
          pressed.delete(member);
        }

        settle(getMembers());
      },
    );
  }
}

customElements.define('mx-button-group', ButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    'mx-button-group': ButtonGroup;
  }
}
