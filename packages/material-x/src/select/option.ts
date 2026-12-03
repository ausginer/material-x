// oxlint-disable import/no-mutable-exports
import { Bool } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useContext } from '@ydinjs/core/controllers/useContext.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import type { Valuable, ValuableProps } from '@ydinjs/core/traits/valuable.js';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import { useCore } from '../core/utils/useCore.ts';
import { readLabel } from '../menu/menu-item-core.ts';
import itemStyles from '../menu/styles/item/main.css.ts' with { type: 'css' };
import optionTemplate from './option.tpl.html' with { type: 'html' };
import { SELECT_CTX, SELECT_ELEMENTS } from './select-context.ts';
import defaultStyles from './styles/option/main.css.ts' with { type: 'css' };

export type OptionProperties = DisableableProps & ValuableProps;
export type OptionEvents = Readonly<{
  input: Event;
  change: Event;
}>;
export type OptionCSSProperties = Record<never, never>;

const OptionConstructor: Composed<
  ControlledElementConstructor,
  [typeof Valuable, typeof Disableable]
> = compose(ControlledElement);

/** The option's label: the text of its default slot, as a native option's. */
export let label: (option: Option) => string;

/**
 * @tag mx-option
 *
 * @summary An option of an `mx-select`.
 *
 * @description
 * An option is a child of an `mx-select`, which sets its states. It takes no
 * focus. Choosing it fires the select's `input` and `change` at it.
 *
 * @attr {string} value - The value the option stands for. Defaults to its
 *   label's text, with the white space collapsed, as a native `<option>`'s.
 * @attr {boolean} disabled - Disables the option. The keyboard and typeahead
 *   skip it, and a press on it does nothing.
 *
 * @slot - The label. Its text is what the select's field shows and what
 *   typeahead matches.
 * @slot lead - A leading icon.
 * @slot trail - A trailing icon or trailing text, such as a shortcut.
 *
 * @event input - Fired at the option when the user chooses it, before
 *   `change`. It bubbles and is composed.
 * @event change - Fired at the option when the user chooses it. It bubbles
 *   and isn't composed.
 */
export default class Option extends OptionConstructor {
  static {
    label = (option: Option): string => readLabel(option.#slot);
  }

  readonly #slot: HTMLSlotElement;

  constructor() {
    super();

    useCore(this, [optionTemplate], { role: 'option' }, [
      itemStyles,
      defaultStyles,
    ]);

    this.#slot = this.shadowRoot!.querySelector<HTMLSlotElement>('.label')!;

    const innards = internals(this);
    innards.ariaSelected = 'false';

    useAttributes(this, {
      disabled: via(Bool, (_, value) => {
        innards.ariaDisabled = value ? 'true' : null;
      }),
    });

    useContext(this, SELECT_CTX, SELECT_ELEMENTS, (update) => {
      update?.();
      return update;
    });

    // TODO: Remove when :has-slotted is baseline.
    useHasSlottedPolyfill(this);
  }

  override get value(): string {
    return this.getAttribute('value') ?? label(this);
  }

  override set value(value: string | null) {
    if (value == null) {
      this.removeAttribute('value');
    } else {
      this.setAttribute('value', value);
    }
  }
}

customElements.define('mx-option', Option);

declare global {
  interface HTMLElementTagNameMap {
    'mx-option': Option;
  }
}
