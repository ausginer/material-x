import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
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
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import { useChildContext } from '../core/utils/useChildContext.ts';
import { useCore } from '../core/utils/useCore.ts';
import itemStyles from '../menu/styles/item/main.css.ts' with { type: 'css' };
import { readLabel } from '../menu/utils.ts';
import optionTemplate from './option.tpl.html' with { type: 'html' };
import defaultStyles from './styles/option/main.css.ts' with { type: 'css' };
import { optionContext } from './utils.ts';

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

/**
 * An option is a child of an `mx-select`, which sets its states. It takes no
 * focus. Choosing it fires the select's `input` and `change` at it.
 *
 * @tag mx-option
 *
 * @summary An option of an `mx-select`.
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
  readonly #slot: HTMLSlotElement;

  constructor() {
    super();

    const root = useCore(this, [optionTemplate], { role: 'option' }, [
      itemStyles,
      defaultStyles,
    ]);

    this.#slot = root.querySelector<HTMLSlotElement>('.label')!;

    const innards = internals(this);
    innards.ariaSelected = 'false';

    const notify = useChildContext(
      this,
      optionContext,
      {
        selected(value = false) {
          toggleState(innards, 'selected', value);
          innards.ariaSelected = String(value);
        },
        active(value = false) {
          toggleState(innards, 'active', value);
        },
      },
      { label: () => readLabel(this.#slot) },
    );

    useAttributes(this, {
      disabled: via(Bool, (_, value) => {
        innards.ariaDisabled = value ? 'true' : null;
        notify();
      }),
      value: notify,
    });

    // The label is the text of everything in the slot, as a native
    // `<option>`'s is, so the option observes each assigned text node, and the
    // text and children of each assigned element at any depth (`repo:RD-126`
    // property 9, an exception to `repo:RD-125` property 2).
    // oxlint-disable-next-line ydin/no-mutation-observer -- a text that changes in place dispatches no `slotchange`
    const text = new MutationObserver(notify);

    this.#slot.addEventListener('slotchange', () => {
      text.disconnect();

      for (const node of this.#slot.assignedNodes()) {
        text.observe(node, {
          characterData: true,
          childList: true,
          subtree: true,
        });
      }

      notify();
    });

    // TODO: Remove when :has-slotted is baseline.
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));
  }

  override get value(): string {
    return this.getAttribute('value') ?? readLabel(this.#slot);
  }

  override set value(value: string | null) {
    setAttribute(this, 'value', value);
  }
}

customElements.define('mx-option', Option);

declare global {
  interface HTMLElementTagNameMap {
    'mx-option': Option;
  }
}
