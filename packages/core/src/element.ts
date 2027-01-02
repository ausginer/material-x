// oxlint-disable import/no-mutable-exports
import { forEachMaybePromise } from './utils/runtime.ts';

/**
 * The state that the browser hands back to a form-associated host: what the
 * host gave `setFormValue`, or the browser's value for autofill.
 */
export type FormStateRestoreState = File | string | FormData | null;

/**
 * Why the browser restores a form-associated host's state.
 */
export type FormStateRestoreMode = 'restore' | 'autocomplete';

/**
 * Controls a `ControlledElement` through optional lifecycle and attribute
 * hooks.
 */
export interface ElementController {
  /**
   * Invoked when the host receives `attributeChangedCallback`.
   *
   * @param name - The changed attribute name.
   * @param oldValue - The previous serialized value.
   * @param newValue - The next serialized value.
   * @param namespace - The namespace of the changed attribute, if any.
   */
  attrChanged?(
    name: string,
    oldValue: string | null,
    newValue: string | null,
    namespace: string | null,
  ): void | Promise<void>;

  /**
   * Invoked when the host connects to the document.
   */
  connected?(): void | Promise<void>;

  /**
   * Invoked when the host disconnects from the document.
   */
  disconnected?(): void | Promise<void>;

  /**
   * Invoked when the host is moved to a new document via `adoptNode`.
   */
  adopted?(): void | Promise<void>;

  /**
   * Invoked when the host is associated with a form.
   */
  formAssociated?(): void | Promise<void>;

  /**
   * Invoked when the host's disabled state changes, by its own `disabled`
   * attribute or a `<fieldset>` around it.
   *
   * @param disabled - Whether the host is now disabled.
   */
  formDisabled?(disabled: boolean): void | Promise<void>;

  /**
   * Invoked when the host's owning form is reset.
   */
  formReset?(): void | Promise<void>;

  /**
   * Invoked when the browser restores the host's state, after a navigation or
   * by autofill.
   *
   * @param state - The state that the host gave `setFormValue`, its value
   * when it gave none, or the browser's value for autofill.
   * @param mode - `'restore'` after a navigation, `'autocomplete'` for
   * autofill.
   */
  formStateRestore?(
    state: FormStateRestoreState,
    mode: FormStateRestoreMode,
  ): void | Promise<void>;
}

/**
 * Registers a controller on a host element.
 *
 * @remarks This helper is supported only during host construction, before the
 * first connection. Controllers added after the element has already connected
 * are not backfilled with prior lifecycle callbacks.
 *
 * @param element - The host element controlled by the given controller.
 * @param controller - The controller to register on the host.
 */
export let use: (
  element: ControlledElement,
  controller: ElementController,
) => void;

/**
 * Returns the `ElementInternals` associated with a host element.
 *
 * @param element - The host element whose internals should be returned.
 * @returns The host `ElementInternals` instance.
 */
export let internals: (element: ControlledElement) => ElementInternals;

/**
 * The subset of the custom element lifecycle callbacks recognized by the
 * platform. Implemented by {@link ControlledElement}, which forwards each
 * callback to its registered {@link ElementController}s.
 */
export interface CustomElement {
  /**
   * Invoked by the platform when one of `observedAttributes` changes.
   *
   * @param name - The changed attribute name.
   * @param oldValue - The previous serialized value.
   * @param newValue - The next serialized value.
   * @param namespace - The namespace of the changed attribute, if any.
   */
  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
    namespace: string | null,
  ): void;

  /**
   * Invoked when the host connects to the document.
   */
  connectedCallback(): void;

  /**
   * Invoked when the host disconnects from the document.
   */
  disconnectedCallback(): void;

  /**
   * Invoked when the host is moved to a new document via `adoptNode`.
   */
  adoptedCallback(): void;

  /**
   * Invoked when the host is associated with a form.
   */
  formAssociatedCallback(): void;

  /**
   * Invoked when the host's disabled state changes, by its own `disabled`
   * attribute or a `<fieldset>` around it.
   *
   * @param disabled - Whether the host is now disabled.
   */
  formDisabledCallback(disabled: boolean): void;

  /**
   * Invoked when the host's owning form is reset.
   */
  formResetCallback(): void;

  /**
   * Invoked when the browser restores the host's state, after a navigation or
   * by autofill.
   *
   * @param state - The state that the host gave `setFormValue`, its value
   * when it gave none, or the browser's value for autofill.
   * @param mode - `'restore'` after a navigation, `'autocomplete'` for
   * autofill.
   */
  formStateRestoreCallback(
    state: FormStateRestoreState,
    mode: FormStateRestoreMode,
  ): void;
}

/**
 * Optional static shape supported by custom elements built on this base class.
 */
export interface CustomElementStatics {
  /**
   * Enables form association for the custom element.
   */
  readonly formAssociated?: boolean;

  /**
   * Attributes that should trigger `attributeChangedCallback`.
   */
  readonly observedAttributes?: readonly string[];
}

/**
 * The base class of a custom element whose behavior is in controllers. An
 * `HTMLElement` has one method for each lifecycle callback. This class passes
 * each callback to every {@link ElementController} that {@link use} registered,
 * so several independent behaviors can act on the same one.
 *
 * ```ts
 * class NetworkStatus extends ControlledElement {
 *   constructor() {
 *     super();
 *
 *     const update = () => {
 *       this.textContent = navigator.onLine ? 'Online' : 'Offline';
 *     };
 *
 *     use(this, {
 *       connected() {
 *         update();
 *         window.addEventListener('online', update);
 *         window.addEventListener('offline', update);
 *       },
 *       disconnected() {
 *         window.removeEventListener('online', update);
 *         window.removeEventListener('offline', update);
 *       },
 *     });
 *   }
 * }
 *
 * customElements.define('network-status', NetworkStatus);
 * ```
 *
 * A subclass makes sure that:
 *
 * - Its static `observedAttributes` names each attribute that a controller
 *   follows, and its static `formAssociated` is `true` when a controller has a
 *   form callback, as {@link CustomElementStatics} says. The browser runs no
 *   such callback without them.
 * - A lifecycle callback that it overrides calls `super`'s. Without that, the
 *   controllers don't get the callback.
 *
 * The class has no reactivity of its own: a change of a property runs nothing.
 */
export class ControlledElement extends HTMLElement implements CustomElement {
  static {
    use = (element: ControlledElement, controller: ElementController): void => {
      element.#controllers.push(controller);
    };
    internals = (element: ControlledElement): ElementInternals =>
      element.#internals;
  }

  readonly #internals = this.attachInternals();
  // Held for the element's life. WebKit collects a `states` set that nothing
  // holds, and its next `states` is a new set that reads as empty, though the
  // element keeps its states (#627).
  // eslint-disable-next-line @typescript-eslint/no-unused-private-class-members -- held, never read
  readonly #states = this.#internals.states;
  readonly #controllers: ElementController[] = [];

  attributeChangedCallback(
    ...args: Readonly<Parameters<NonNullable<ElementController['attrChanged']>>>
  ): void {
    forEachMaybePromise(this.#controllers, (controller) =>
      controller.attrChanged?.(...args),
    );
  }

  connectedCallback(): void {
    forEachMaybePromise(this.#controllers, (controller) =>
      controller.connected?.(),
    );
  }

  disconnectedCallback(): void {
    forEachMaybePromise(this.#controllers, (controller) =>
      controller.disconnected?.(),
    );
  }

  adoptedCallback(): void {
    forEachMaybePromise(this.#controllers, (controller) =>
      controller.adopted?.(),
    );
  }

  formAssociatedCallback(): void {
    forEachMaybePromise(this.#controllers, (controller) =>
      controller.formAssociated?.(),
    );
  }

  formDisabledCallback(disabled: boolean): void {
    forEachMaybePromise(this.#controllers, (controller) =>
      controller.formDisabled?.(disabled),
    );
  }

  formResetCallback(): void {
    forEachMaybePromise(this.#controllers, (controller) =>
      controller.formReset?.(),
    );
  }

  formStateRestoreCallback(
    state: FormStateRestoreState,
    mode: FormStateRestoreMode,
  ): void {
    forEachMaybePromise(this.#controllers, (controller) =>
      controller.formStateRestore?.(state, mode),
    );
  }
}

export type ControlledElementConstructor = typeof ControlledElement &
  CustomElementStatics;
