import { Bool } from '../attribute.ts';
import { setOwnARIA } from '../controllers/useARIA.ts';
import { useAttributes } from '../controllers/useAttributes.ts';
import { internals, type ControlledElement } from '../element.ts';
import { attribute, Controlled, type Props } from './attribute-traits.ts';
import { trait } from './composition.ts';

const anchors = new WeakMap<HTMLElement, HTMLElement>();

/**
 * Element trait that gives a form-associated element the validation surface
 * of a native control, with validity and its display both set by the
 * consumer.
 *
 * - **Validity** is the element's custom validity, set by
 *   {@link Validatable.setCustomValidity}. The platform derives from it what
 *   it derives for a native control: submission blocking, the `invalid` event,
 *   `:invalid` and `:valid`, `validity` and `validationMessage`. The element
 *   has no native validators.
 * - **The error display** is the `error` attribute. Nothing else sets or
 *   clears it: no method, event, submission or form reset.
 *
 * A form reset leaves both as they are, so clear them in the form's `reset`
 * listener.
 *
 * @remarks Set `error` and `required` rather than `aria-invalid` and
 * `aria-required` on the host: the element's control carries those states.
 */
@trait
export class Validatable extends Controlled {
  /**
   * Whether the element shows its error display. Its accessible control is
   * announced as invalid while it is set.
   */
  @attribute(Bool) accessor error!: boolean;
  /**
   * Whether the element's accessible control is announced as required. It
   * doesn't change validity, doesn't block submission and doesn't make
   * `:required` match: select `[required]` in styles, and validate in the
   * consumer's code.
   */
  @attribute(Bool) accessor required!: boolean;

  /** The element's validity state, as a native control's `validity`. */
  get validity(): ValidityState {
    return internals(this).validity;
  }

  /** The custom validity message, or `''` while the element is valid. */
  get validationMessage(): string {
    return internals(this).validationMessage;
  }

  /** Whether the element is a candidate for constraint validation. */
  get willValidate(): boolean {
    return internals(this).willValidate;
  }

  /** The element's form owner. */
  get form(): HTMLFormElement | null {
    return internals(this).form;
  }

  /** The labels associated with the element. */
  get labels(): NodeList {
    return internals(this).labels;
  }

  /**
   * Returns whether the element is valid, and fires `invalid` at it when it
   * isn't. Changes no attribute or state.
   */
  checkValidity(): boolean {
    return internals(this).checkValidity();
  }

  /**
   * Returns whether the element is valid. When it isn't, fires `invalid` at
   * it and, unless a listener cancels the event, reports the message to the
   * user. Changes no attribute or state.
   */
  reportValidity(): boolean {
    return internals(this).reportValidity();
  }

  /**
   * Sets the element's custom validity: a non-empty message makes it invalid
   * with that message, and `''` makes it valid.
   */
  setCustomValidity(message: string): void {
    internals(this).setValidity(
      { customError: message !== '' },
      message,
      anchors.get(this),
    );
  }
}

/**
 * Framework-facing props derived from {@link Validatable}.
 */
export type ValidatableProps = Props<typeof Validatable>;

function present(value: string | null): string | null {
  return value == null ? null : 'true';
}

/**
 * Announces a {@link Validatable} element's `error` and `required` on its
 * accessible control, and points the validation message that the browser
 * reports at that control. Use it for an element whose control is in its shadow
 * tree, where assistive technology doesn't read the host's two attributes.
 *
 * It sets the component's own `aria-invalid` to `"true"` while `error` is set,
 * and its own `aria-required` to `"true"` while `required` is set. If `useARIA`
 * mirrors the host to `target`, a host's `aria-invalid` or `aria-required`
 * comes first. It sets no custom state, so a component that styles one sets it
 * itself.
 *
 * @param host - The form-associated element.
 * @param target - The element's accessible control in its shadow tree.
 */
export function useValidatable(
  host: Validatable & ControlledElement,
  target: HTMLElement,
): void;
/**
 * Announces a {@link Validatable} element's `error` and `required` on the
 * element itself, and points the validation message that the browser reports at
 * `anchor`. Use it for an element that is its own accessible control.
 *
 * It sets the internals' `ariaInvalid` to `"true"` while `error` is set, and
 * their `ariaRequired` to `"true"` while `required` is set. The host's
 * `aria-invalid` and `aria-required` attributes come first, as the platform
 * reads an attribute before the internals. It sets no custom state, so a
 * component that styles one sets it itself.
 *
 * @param host - The form-associated element.
 * @param target - The host's `ElementInternals`.
 * @param anchor - The element in the host's shadow tree that reported
 *   validation messages point at.
 */
export function useValidatable(
  host: Validatable & ControlledElement,
  target: ElementInternals,
  anchor: HTMLElement,
): void;
export function useValidatable(
  host: Validatable & ControlledElement,
  target: HTMLElement | ElementInternals,
  anchor?: HTMLElement,
): void {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  anchors.set(host, anchor ?? (target as HTMLElement));

  useAttributes(host, {
    error(_, value) {
      if (target instanceof HTMLElement) {
        setOwnARIA(target, 'aria-invalid', present(value));
      } else {
        target.ariaInvalid = present(value);
      }
    },
    required(_, value) {
      if (target instanceof HTMLElement) {
        setOwnARIA(target, 'aria-required', present(value));
      } else {
        target.ariaRequired = present(value);
      }
    },
  });
}
