// oxlint-disable import/no-mutable-exports
import { Bool, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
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
import { usePressBesideText } from '../core/utils/usePressBesideText.ts';
import { useValueRestore } from '../core/utils/useValueRestore.ts';
import { useTextFieldARIA } from './hooks/useTextFieldARIA.ts';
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

export let input: (element: TextFieldCore) => InputElement;
/**
 * Writes the populated state and the form value again. A subclass calls it
 * after a change of the internal field that can change the field's value.
 */
export let sync: (element: TextFieldCore) => void;

export class TextFieldCore extends TextFieldCoreConstructor {
  static override readonly observedAttributes: readonly string[] = [
    'enterkeyhint',
  ];

  static {
    input = (element: TextFieldCore): InputElement => element.#input;
    sync = (element: TextFieldCore): void => element.#sync();
  }

  readonly #input: InputElement;
  /**
   * Set once the user edits the value or a script sets it. Until then, the
   * value follows the `value` attribute. Upgrade and a form reset clear it.
   */
  #isDirty = false;

  constructor(template: HTMLTemplateElement, ...styles: CSSStyleSheet[]) {
    super();

    const edit = readEdit(
      this.shadowRoot?.querySelector<InputElement>('.input'),
    );
    const root = useCore(
      this,
      [template, textFieldCoreTemplate],
      {},
      [defaultStyles, outlinedStyles, notchedOutlineStyles, ...styles],
      { delegatesFocus: true },
    );

    const innards = internals(this);

    this.#input = root.querySelector<InputElement>('.input')!;
    // The styles read `:placeholder-shown`, which matches only a control that
    // has a placeholder. The template can't carry an empty one, because the
    // build's HTML minifier removes it.
    this.#input.placeholder = '';

    // The user's edit in a prerendered field is a value that the user entered:
    // it is dirty, and kept without an event.
    if (edit) {
      // The type is still the template's, so the write puts the caret at the
      // end of the value, where an `email` or a `number`, which gives no
      // selection, keeps it.
      this.#input.value = edit.value;

      if (edit.selectionStart != null) {
        this.#input.setSelectionRange(
          edit.selectionStart,
          edit.selectionEnd,
          edit.selectionDirection!,
        );
      }

      this.#isDirty = true;
    }

    this.#sync();

    useNameable(this, this.#input);
    // Its own `disabled` and a disabled fieldset's both call back here.
    useFormDisabled(this, (disabled) => {
      this.#input.disabled = disabled;
    });
    useValidatable(this, this.#input);

    useAttributes(this, {
      enterkeyhint: transfer(this.#input, 'enterkeyhint'),
      inputmode: transfer(this.#input, 'inputmode'),
      readonly: transfer(this.#input, 'readonly'),
      value: (_, newValue) => {
        if (!this.#isDirty) {
          this.#input.value = newValue ?? '';
          this.#sync();
        }

        // The default value carries the attribute into a serialized root. It
        // is written after the value: written first, it would give a clean
        // field the value with the caret at the start, and the value's write,
        // which would then change nothing, would leave the caret there.
        this.#input.defaultValue = newValue ?? '';
      },
      outlined: via(Bool, (_, newValue) => {
        toggleState(innards, 'outlined', newValue);
      }),
      error: via(Bool, (_, newValue) => {
        toggleState(innards, 'error', newValue);
      }),
    });

    useValueRestore(
      this,
      edit,
      (value) => {
        this.#input.value = value;
        this.#isDirty = true;
      },
      () => this.#sync(),
    );

    useFormReset(this, () => {
      this.#input.value = this.getAttribute('value') ?? '';
      this.#isDirty = false;
      this.#sync();
    });

    useTextFieldARIA(
      this,
      this.#input,
      root.querySelector<HTMLSlotElement>('.label slot')!,
      [
        [
          root.querySelector<HTMLElement>('#support')!,
          root.querySelector<HTMLSlotElement>('#support slot')!,
        ],
        [
          root.querySelector<HTMLElement>('#counter')!,
          root.querySelector<HTMLSlotElement>('#counter slot')!,
        ],
      ],
    );

    usePressBesideText(
      this,
      this.#input,
      root.querySelectorAll('.lead, .prefix, .suffix, .trail'),
    );

    this.#input.addEventListener('input', () => {
      this.#isDirty = true;
      this.#sync();
    });
    this.#input.addEventListener('change', () => {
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
    toggleState(internals(this), 'populated', !!this.#input.value);
    internals(this).setFormValue(
      this.#input.value,
      this.#isDirty ? `${this.localName}:${this.#input.value}` : null,
    );
  }
}
