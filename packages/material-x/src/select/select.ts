import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import { useSlot } from '@ydinjs/core/controllers/useSlot.js';
import {
  ControlledElement,
  internals,
  use,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import type { Nameable, NameableProps } from '@ydinjs/core/traits/nameable.js';
import {
  type Validatable,
  useValidatable,
  type ValidatableProps,
} from '@ydinjs/core/traits/validatable.js';
import type { Valuable, ValuableProps } from '@ydinjs/core/traits/valuable.js';
import { ActiveDescendant } from '@ydinjs/core/utils/ActiveDescendant.js';
import { AttributeClaimer } from '@ydinjs/core/utils/AttributeClaimer.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { Typeahead } from '@ydinjs/core/utils/Typeahead.js';
import {
  useNotchedOutline,
  $notchedOutline,
} from '../core/animations/notched-outline/notched-outline.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';
import '../menu/menu.ts';
import type { MenuLike, MenuLikeProps } from '../menu/menu-like.ts';
import Option from './option.ts';
import type { SelectLike, SelectLikeProps } from './select-like.ts';
import selectTemplate from './select.tpl.html' with { type: 'html' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import outlinedStyles from './styles/outlined/main.css.ts' with { type: 'css' };
import { optionReceivers, type OptionReceiver } from './utils.ts';

export type {
  OptionCSSProperties,
  OptionEvents,
  OptionProperties,
} from './option.ts';

export type { MenuColor } from '../menu/menu-like.ts';

export type SelectProperties = SelectLikeProps &
  MenuLikeProps &
  ValuableProps &
  DisableableProps &
  NameableProps &
  ValidatableProps;
export type SelectEvents = Readonly<{
  input: Event;
  change: Event;
  invalid: Event;
}>;
export type SelectCSSProperties = Readonly<{
  '--md-text-field-container-height'?: string;
  '--md-text-field-input-line-height'?: string;
  '--md-text-field-container-padding-inline'?: string;
  '--md-text-field-container-icon-padding-inline'?: string;
  '--md-text-field-leading-icon-size'?: string;
  '--md-text-field-trailing-icon-size'?: string;
  '--md-text-field-focus-duration'?: string;
  '--md-text-field-focus-easing'?: string;
  '--md-text-field-supporting-text-row-gap'?: string;
  '--md-select-menu-max-block-size'?: string;
}>;

const SelectConstructor: Composed<
  ControlledElementConstructor,
  [
    typeof SelectLike,
    typeof MenuLike,
    typeof Valuable,
    typeof Disableable,
    typeof Nameable,
    typeof Validatable,
  ]
> = compose(ControlledElement);

/** The host's attributes that its name and description read. */
const OBSERVED: MutationObserverInit = {
  attributeFilter: ['aria-label', 'aria-labelledby', 'aria-describedby'],
};

/** The option's label, which the field shows and typeahead matches. */
const label = (option: Option): string => optionReceivers.get(option)!.label();

/** The options that a page key moves by. */
const PAGE = 10;

/** The offset of each key that moves the active option while open. */
const MOVES: Readonly<Record<string, number>> = {
  ArrowDown: 1,
  ArrowUp: -1,
  PageDown: PAGE,
  PageUp: -PAGE,
  Home: -Infinity,
  End: Infinity,
};

function isEnabled(option: Option): boolean {
  return !option.disabled;
}

/**
 * A key that types a character: one code point, with no `Alt`. The caller
 * leaves out `Ctrl` and `Meta`.
 */
function isCharacter({ key, altKey }: KeyboardEvent): boolean {
  return (
    !altKey && key.length === String.fromCodePoint(key.codePointAt(0)!).length
  );
}

/**
 * @tag mx-select
 *
 * @summary Selects let users choose one option from a menu.
 *
 * @description
 * **The value is the consumer's.** Choosing an option changes nothing: it
 * fires `input` and then `change` at the chosen `mx-option`. Read
 * `event.target.value` and set the select's `value`, which selects the first
 * option with that value and shows its label. Choosing the selected option
 * fires nothing.
 *
 * ```js
 * select.addEventListener('change', (event) => {
 *   select.value = event.target.value;
 * });
 * ```
 *
 * **The menu** opens and closes on the user's input. No attribute or property
 * opens it, and no event reports it. It is in the top layer, so no ancestor
 * clips it, and it is placed below the field, or above it where there is no
 * room below.
 *
 * **Name.** Put the name in the `label` slot, or use a `<label>`, a host
 * `aria-labelledby` or a host `aria-label`. The order is `aria-labelledby`,
 * `aria-label`, the slot, `<label>`.
 *
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity and the `error` attribute sets its error display. Nothing
 * else changes either, a form reset included. Set `error` and `required`
 * rather than `aria-invalid` and `aria-required` on the host. Put the error
 * message in the `support` slot. A form reset doesn't change `value`: reset it
 * in the form's `reset` listener.
 *
 * **Focus.** The select takes focus itself. It writes `tabindex="0"` when it
 * connects without one.
 *
 * @attr {string} value - The value of the selected option. No option is
 *   selected while no option has it.
 * @attr {boolean} outlined - Enables outlined style.
 * @attr {"vibrant"} color - Draws the menu in the vibrant colour style. Omit
 *   for the standard one.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {string} name - Name submitted with form data. The form value is the
 *   selected option's value, and nothing is submitted while none is selected.
 * @attr {boolean} error - Shows the error display: `:state(error)`, Material's
 *   error appearance, and the select announced as invalid.
 *   Set by the consumer only.
 * @attr {boolean} required - Announces the select as required. It doesn't
 *   change validity, block submission or make `:required` match.
 *
 * @slot - The `mx-option` elements.
 * @slot label - The label, which floats as the text field's does.
 * @slot lead - A leading icon.
 * @slot support - Supporting text, and the error message.
 *
 * @csspart field - The selected option's label.
 * @csspart label - The label's container.
 * @csspart lead - The leading icon's container.
 * @csspart support - The supporting text's container.
 * @csspart menu - The menu, an `mx-menu` that is a popover listbox.
 *
 * @cssprop --md-text-field-container-height - Overrides field height.
 * @cssprop --md-text-field-input-line-height - Overrides the value's line
 * height.
 * @cssprop --md-text-field-container-padding-inline - Overrides horizontal
 * field padding.
 * @cssprop --md-text-field-container-icon-padding-inline - Overrides icon
 * inline padding.
 * @cssprop --md-text-field-leading-icon-size - Overrides leading icon size.
 * @cssprop --md-text-field-trailing-icon-size - Overrides the dropdown
 * arrow's size.
 * @cssprop --md-text-field-focus-duration - Overrides focus transition
 * duration. Under `prefers-reduced-motion: reduce`, the label moves and the
 * prefix and the suffix appear at once, and the label's colour keeps this
 * duration.
 * @cssprop --md-text-field-focus-easing - Overrides focus transition easing.
 * @cssprop --md-text-field-supporting-text-row-gap - Overrides gap above
 * supporting text.
 * @cssprop --md-select-menu-max-block-size - Bounds the menu's block size
 * below the space available. Defaults to none.
 *
 * @state populated - An option is selected.
 * @state open - The menu is open.
 * @state outlined - The select is outlined.
 * @state error - The error display is shown.
 *
 * @event input - Fired at the chosen `mx-option`, before `change`. It bubbles
 *   and is composed. Its target is the chosen option.
 * @event change - Fired at the chosen `mx-option`. It bubbles and isn't
 *   composed. Its target is the chosen option.
 * @event invalid - Fired at the host when a validity check finds it invalid.
 *   It doesn't bubble and is cancelable.
 */
@withParts($notchedOutline)
export default class Select extends SelectConstructor {
  static override formAssociated = true;

  constructor() {
    super();

    const root = useCore(
      this,
      [selectTemplate],
      { role: 'combobox', ariaHasPopup: 'listbox', ariaExpanded: 'false' },
      [defaultStyles, outlinedStyles],
    );

    const innards = internals(this);
    const menu = root.querySelector<HTMLElement>('.menu')!;
    const field = root.querySelector<HTMLElement>('.input')!;
    const slot = menu.querySelector('slot')!;
    const labelSlot = root.querySelector<HTMLSlotElement>('slot[name=label]')!;
    const supportSlot =
      root.querySelector<HTMLSlotElement>('slot[name=support]')!;

    const active = new ActiveDescendant<Option>(
      innards,
      slot,
      (previous, next) => {
        if (previous) {
          toggleState(internals(previous), 'active', false);
        }

        if (next) {
          toggleState(internals(next), 'active', true);
        }
      },
    );
    const typeahead = new Typeahead<Option>(label);
    let options: readonly Option[] = [];
    let selected: Option | undefined;
    // Whether the menu was open when the current press began. Light dismiss
    // closes it before the press's `click`, which then doesn't open it again.
    let wasOpen = false;

    const isOpen = () => menu.matches(':popover-open');
    const getEnabled = () => options.filter(isEnabled);

    // Reads the options and the value, and shows the selected option: its
    // label in the field, its states, and the form value.
    const update = () => {
      const assigned = getOptions();
      const value = this.getAttribute('value');
      const next =
        value == null
          ? undefined
          : assigned.find((option) => option.value === value);

      for (const option of options) {
        if (!assigned.includes(option)) {
          toggleState(internals(option), 'selected', false);
          internals(option).ariaSelected = 'false';
        }
      }

      if (active.active && !assigned.includes(active.active)) {
        active.set(null);
      }

      for (const option of assigned) {
        const optionInnards = internals(option);
        const isSelected = option === next;

        toggleState(optionInnards, 'selected', isSelected);
        optionInnards.ariaSelected = String(isSelected);
      }

      options = assigned;
      selected = next;
      field.textContent = next ? label(next) : '';

      toggleState(innards, 'populated', !!next);
      innards.setFormValue(next ? next.value : null);
    };

    // An option calls `update` when its label, `value` or `disabled` changes.
    const getOptions = useChildren<OptionReceiver, Option>(
      this,
      slot,
      optionReceivers,
      {
        join: (_, option) => option.watch(update),
        leave: (_, option) => option.watch(null),
        update,
      },
    );

    // Opens the menu with `option` active, or the selected or first enabled.
    const open = (option?: Option) => {
      menu.showPopover();
      active.set(
        option ??
          (selected && isEnabled(selected) ? selected : getEnabled()[0]) ??
          null,
      );
    };

    // Closes the menu, and fires `input` and `change` at `option` unless it is
    // the selected one.
    const choose = (option: Option | null) => {
      menu.hidePopover();

      if (option && isEnabled(option) && option !== selected) {
        option.dispatchEvent(
          new Event('input', { bubbles: true, composed: true }),
        );
        option.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };

    const outline = root.querySelector<HTMLElement>('.notched-outline')!;

    useNotchedOutline(
      this,
      root.querySelector<HTMLElement>('.label')!,
      outline,
    );

    // The field's container, which the reported message points at.
    useValidatable(this, innards, outline);

    // The label slot names the combobox only while the host has no name of
    // its own: the internals' references are the default for
    // `aria-labelledby`, which the name computation takes before a host
    // `aria-label`.
    const sync = () => {
      update();

      const labels = labelSlot.assignedElements();
      innards.ariaLabelledByElements =
        labels.length > 0 &&
        !this.hasAttribute('aria-labelledby') &&
        !this.hasAttribute('aria-label')
          ? labels
          : null;

      const descriptions = supportSlot.assignedElements();
      innards.ariaDescribedByElements =
        descriptions.length > 0 && !this.hasAttribute('aria-describedby')
          ? descriptions
          : null;
    };

    // The consumer's `tabindex` stands.
    const claims = new AttributeClaimer(this);

    useConnected(this, () => {
      claims.set({ tabindex: '0' });
      sync();
    });
    useMutationObserver(this, sync, OBSERVED);
    useSlot(this, labelSlot, sync);
    useSlot(this, supportSlot, sync);

    useAttributes(this, {
      value: update,
      outlined: via(Bool, (_, value) => {
        toggleState(innards, 'outlined', value);
      }),
      error: via(Bool, (_, value) => {
        toggleState(innards, 'error', value);
      }),
      color: (_, value) => {
        setAttribute(menu, 'color', value);
      },
    });

    // A restore after a navigation may write another element's state into the
    // form value, so the form value is written again from the selected option,
    // which only the consumer changes (#214).
    use(this, {
      formStateRestore: () => {
        innards.setFormValue(selected ? selected.value : null);
      },
    });

    useFormDisabled(this, (disabled) => {
      if (disabled) {
        menu.hidePopover();
      }
    });

    useEvents(
      this,
      {
        beforetoggle: (event) => {
          const willOpen = event.newState === 'open';

          toggleState(innards, 'open', willOpen);
          innards.ariaExpanded = String(willOpen);

          if (!willOpen) {
            active.set(null);
          }
        },
      },
      menu,
    );

    useEvents(this, {
      keydown: (event) => {
        if (event.ctrlKey || event.metaKey) {
          return;
        }

        const { key, altKey } = event;
        const enabled = getEnabled();

        if (!isOpen()) {
          if (
            altKey
              ? key === 'ArrowDown'
              : ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)
          ) {
            open();
          } else if (!altKey && (key === 'Home' || key === 'End')) {
            open(enabled.at(key === 'Home' ? 0 : -1));
          } else if (isCharacter(event)) {
            open(typeahead.find(key, event.timeStamp, enabled, selected));
          } else {
            return;
          }

          event.preventDefault();
          return;
        }

        if (key === 'Tab') {
          // Focus moves on, as the default action of the key.
          choose(active.active);
          return;
        }

        if (altKey ? key === 'ArrowUp' : key === 'Enter') {
          choose(active.active);
        } else if (key === ' ' && !typeahead.isTyping(event.timeStamp)) {
          choose(active.active);
        } else if (altKey) {
          return;
        } else if (Object.hasOwn(MOVES, key)) {
          active.move(enabled, MOVES[key]!);
        } else if (isCharacter(event)) {
          const match = typeahead.find(
            key,
            event.timeStamp,
            enabled,
            active.active ?? undefined,
          );

          if (match) {
            active.set(match);
          }
        } else {
          // `Escape` is the popover's close request.
          return;
        }

        event.preventDefault();
      },
      pointerdown: () => {
        wasOpen = isOpen();
      },
      click: (event) => {
        const path = event.composedPath();
        const option = path.find(
          (node): node is Option =>
            node instanceof Option && options.includes(node),
        );
        const pressedOpen = wasOpen;

        wasOpen = false;

        if (option) {
          if (isEnabled(option)) {
            choose(option);
          }
        } else if (
          // A label's activation has the host as its target, and a press on
          // the menu's own box isn't a press on the field.
          path[0] !== this &&
          !path.includes(menu) &&
          !pressedOpen
        ) {
          open();
        }
      },
      focusout: (event) => {
        if (
          isOpen() &&
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          !this.contains(event.relatedTarget as Node | null)
        ) {
          menu.hidePopover();
        }
      },
    });

    // TODO: Remove when :has-slotted and :host:has() are baseline.
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));
  }
}

customElements.define('mx-select', Select);

declare global {
  interface HTMLElementTagNameMap {
    'mx-select': Select;
  }
}
