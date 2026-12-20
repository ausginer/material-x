// oxlint-disable import/no-mutable-exports
import {
  Bool,
  setAttribute,
  Str,
  type ConverterOf,
} from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  transfer,
  useAttributes,
  via,
} from '@ydinjs/core/controllers/useAttributes.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { useFormReset } from '@ydinjs/core/controllers/useFormReset.js';
import {
  ControlledElement,
  internals,
  use,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import {
  compose,
  trait,
  type Composed,
} from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import { type Nameable, useNameable } from '@ydinjs/core/traits/nameable.js';
import {
  type Validatable,
  useValidatable,
  type ValidatableProps,
} from '@ydinjs/core/traits/validatable.js';
import type { Valuable, ValuableProps } from '@ydinjs/core/traits/valuable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import notchedOutlineStyles from '../core/animations/notched-outline/notched-outline.ctr.css' with { type: 'css' };
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import { readEdit } from '../core/utils/readEdit.ts';
import { useCore } from '../core/utils/useCore.ts';
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import outlinedStyles from './styles/outlined/main.css.ts' with { type: 'css' };
import textFieldCoreTemplate from './text-field-core.tpl.html' with { type: 'html' };

export type TextFieldType =
  | 'text'
  | 'password'
  | 'tel'
  | 'search'
  | 'url'
  | 'number'
  | 'email';

export type TextFieldInputMode =
  | 'text'
  | 'numeric'
  | 'tel'
  | 'search'
  | 'url'
  | 'decimal'
  | 'email'
  | 'none';

type InputElement = HTMLInputElement | HTMLTextAreaElement;

@trait
export class TextFieldLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<TextFieldType>)
  accessor type!: TextFieldType | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<TextFieldInputMode>)
  accessor inputmode!: TextFieldInputMode | null;
  @attribute(Bool) accessor outlined!: boolean;
  @attribute(Bool) accessor readonly!: boolean;
}

export type TextFieldLikeProps = Props<typeof TextFieldLike>;

export type TextFieldProperties = TextFieldLikeProps &
  DisableableProps &
  ValuableProps &
  ValidatableProps;
export type TextFieldEvents = Readonly<{
  change: Event;
  input: InputEvent;
  invalid: Event;
}>;
export type TextFieldCSSProperties = Readonly<{
  '--md-text-field-container-height'?: string;
  '--md-text-field-input-line-height'?: string;
  '--md-text-field-container-padding-inline'?: string;
  '--md-text-field-container-icon-padding-inline'?: string;
  '--md-text-field-leading-icon-size'?: string;
  '--md-text-field-trailing-icon-size'?: string;
  '--md-text-field-focus-duration'?: string;
  '--md-text-field-focus-easing'?: string;
  '--md-text-field-prefix-gap'?: string;
  '--md-text-field-suffix-gap'?: string;
  '--md-text-field-supporting-text-row-gap'?: string;
}>;

export type TextFieldCoreTraits = readonly [
  typeof TextFieldLike,
  typeof Disableable,
  typeof Valuable,
  typeof Nameable,
  typeof Validatable,
];

const TextFieldCoreConstructor: Composed<
  ControlledElementConstructor,
  TextFieldCoreTraits
> = compose(ControlledElement);

const ARIA_PARAMS = {
  'aria-labelledby': ['label'],
  'aria-describedby': ['support', 'counter'],
} as const;

/** The id of a slot's container, which names or describes the input. */
type TextFieldARIASlot = (typeof ARIA_PARAMS)[keyof typeof ARIA_PARAMS][number];

function getFallback(
  slots: ReadonlyArray<Readonly<{ id: string; slot: HTMLSlotElement }>>,
): string | null {
  const ids = slots.flatMap(({ id, slot }) =>
    slot.assignedElements().length > 0 ? [id] : [],
  );

  return ids.length > 0 ? ids.join(' ') : null;
}

/**
 * Names and describes `input` by the elements of the `label`, `support` and
 * `counter` slots, by the ids of the slots' containers, while the host has no
 * `aria-labelledby` or `aria-describedby` of its own.
 */
function useTextFieldARIA(
  host: ControlledElement,
  input: InputElement,
  slots: Readonly<Record<TextFieldARIASlot, HTMLSlotElement>>,
): void {
  const ariaParams = Object.fromEntries(
    Object.entries(ARIA_PARAMS).map(([attr, ids]) => [
      attr,
      ids.map((id) => ({ id, slot: slots[id] })),
    ]),
  );

  useARIA(host, input, (name, value) =>
    name in ariaParams && value == null
      ? // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        getFallback(ariaParams[name as keyof typeof ARIA_PARAMS])
      : value,
  );

  for (const [attr, slots] of Object.entries(ariaParams)) {
    for (const { slot } of slots) {
      slot.addEventListener('slotchange', () => {
        if (host.getAttribute(attr) == null) {
          setAttribute(input, attr, getFallback(slots));
        }
      });
    }
  }
}

export let input: (element: TextFieldCore) => InputElement;

export class TextFieldCore extends TextFieldCoreConstructor {
  static {
    input = (element: TextFieldCore): InputElement => element.#input;
  }

  readonly #input: InputElement;
  /**
   * Set once the user edits the value or a script sets it. Until then, the
   * value follows the `value` attribute. Upgrade and a form reset clear it.
   */
  #isDirty = false;

  constructor(template: HTMLTemplateElement, ...styles: CSSStyleSheet[]) {
    super();

    const edit = readEdit(this);
    const root = useCore(
      this,
      [template, textFieldCoreTemplate],
      {},
      [defaultStyles, outlinedStyles, notchedOutlineStyles, ...styles],
      { delegatesFocus: true },
    );

    const field = root.querySelector<InputElement>('.input')!;
    const label = root.querySelector<HTMLLabelElement>('.label')!;

    const innards = internals(this);

    this.#input = field;

    // The user's edit in a prerendered field is a value that the user entered:
    // it is dirty, and kept without an event.
    if (edit) {
      // The type is still the template's, so the write puts the caret at the
      // end of the value, where an `email` or a `number`, which gives no
      // selection, keeps it.
      field.value = edit.value;

      if (edit.selectionStart != null) {
        field.setSelectionRange(
          edit.selectionStart,
          edit.selectionEnd,
          edit.selectionDirection!,
        );
      }

      this.#isDirty = true;
    }

    this.#sync();

    useNameable(this, field);
    // Its own `disabled` and a disabled fieldset's both call back here.
    useFormDisabled(this, (disabled) => {
      field.disabled = disabled;
    });
    useValidatable(this, field);

    useAttributes(this, {
      inputmode: transfer(field, 'inputmode'),
      readonly: transfer(field, 'readonly'),
      value: (_, newValue) => {
        if (!this.#isDirty) {
          field.value = newValue ?? '';
          this.#sync();
        }

        // The default value carries the attribute into a serialized root. It
        // is written after the value: written first, it would give a clean
        // field the value with the caret at the start, and the value's write,
        // which would then change nothing, would leave the caret there.
        field.defaultValue = newValue ?? '';
      },
      outlined: via(Bool, (_, newValue) => {
        toggleState(innards, 'outlined', newValue);
      }),
      error: via(Bool, (_, newValue) => {
        toggleState(innards, 'error', newValue);
      }),
    });

    // Firefox can hand an element that upgrades after parsing another
    // element's state, and set the form value to it, so only a state that
    // names the element is its own, and the form value is written again either
    // way. A field that the user didn't edit gives no state to restore. The
    // state is from an earlier visit, so it doesn't replace an edit from this
    // one.
    use(this, {
      formStateRestore: (state) => {
        const prefix = `${this.localName}:`;

        if (!edit && typeof state === 'string' && state.startsWith(prefix)) {
          field.value = state.slice(prefix.length);
          this.#isDirty = true;
        }

        this.#sync();
      },
    });

    useFormReset(this, () => {
      field.value = this.getAttribute('value') ?? '';
      this.#isDirty = false;
      this.#sync();
    });

    useTextFieldARIA(this, field, {
      label: label.querySelector('slot')!,
      support: root.querySelector<HTMLSlotElement>('#support slot')!,
      counter: root.querySelector<HTMLSlotElement>('#counter slot')!,
    });

    field.addEventListener('input', () => {
      this.#isDirty = true;
      this.#sync();
    });
    field.addEventListener('change', () => {
      // A native `change` isn't composed, so the host fires its own.
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // TODO: Remove when :has-slotted and :host:has() are baseline.
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));
  }

  get isPopulated(): boolean {
    return internals(this).states.has('populated');
  }

  override get value(): string | null {
    return this.#input.value;
  }

  override set value(value: string | null) {
    this.#input.value = value ?? '';
    this.#isDirty = true;
    this.#sync();
  }

  /**
   * Shows the internal field's value in the populated state and the form
   * value. The user's or a script's value is also the state that the browser
   * restores, after the element's tag name.
   */
  #sync(): void {
    const { value } = this.#input;
    toggleState(internals(this), 'populated', !!value);
    internals(this).setFormValue(
      value,
      this.#isDirty ? `${this.localName}:${value}` : null,
    );
  }
}
