import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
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

/**
 * The states of a pressed member's neighbours, which narrow: the
 * member before it, and the member after it.
 */
const BEFORE_PRESSED = 'group-before-pressed';
const AFTER_PRESSED = 'group-after-pressed';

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
 * @attr {"outlined"|"elevated"|"text"|"tonal"} color - Shared color variant
 * for child buttons.
 * @attr {"xsmall"|"medium"|"large"|"xlarge"} size - Shared size for child
 * buttons.
 * @attr {"round"|"square"} shape - Shared shape for child buttons.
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

    // The pressed member's neighbours, each with its state.
    let marked: ReadonlyArray<readonly [ControlledElement, string]> = [];

    const mark = (next: typeof marked) => {
      for (const [neighbour, state] of marked) {
        toggleState(internals(neighbour), state, false);
      }

      marked = next;

      for (const [neighbour, state] of marked) {
        toggleState(internals(neighbour), state, true);
      }
    };

    const getMembers = useButtonGroupMembers(
      this,
      root.querySelector('slot')!,
      // A neighbour that leaves the group loses its state.
      (members) => {
        mark(marked.filter(([neighbour]) => members.includes(neighbour)));
      },
    );

    const release = () => mark([]);

    useEvents(this, {
      pointerdown: (event) => {
        const members = getMembers();
        const path = event.composedPath();
        const index = members.findIndex((member) => path.includes(member));

        if (index >= 0) {
          const next: Array<readonly [ControlledElement, string]> = [];
          const before = members[index - 1];
          const after = members[index + 1];

          if (before) {
            next.push([before, BEFORE_PRESSED]);
          }

          if (after) {
            next.push([after, AFTER_PRESSED]);
          }

          mark(next);
        }
      },
      pointerup: release,
      pointercancel: release,
    });
  }
}

customElements.define('mx-button-group', ButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    'mx-button-group': ButtonGroup;
  }
}
