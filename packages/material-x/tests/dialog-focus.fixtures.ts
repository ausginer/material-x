import '../src/text-field/text-field.ts';

/**
 * An element of the page with a control in its shadow tree. It takes no focus,
 * because it has neither `delegatesFocus` nor a `focus()` of its own.
 */
class ControlHolder extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
}

customElements.define('test-control-holder', ControlHolder);

export type ControlHolderCase = Readonly<{
  /** The elements to slot, in their order. */
  content: readonly HTMLElement[];
  /** The one that an opening focuses, or `null` for the native dialog. */
  target: HTMLElement | null;
  /** Resolves once the holder's frame, if any, has loaded. */
  loaded: Promise<unknown>;
}>;

function createButton(): HTMLButtonElement {
  const button = document.createElement('button');
  button.textContent = 'Button';

  return button;
}

function createControlHolderCase(
  control: HTMLElement,
  target: HTMLElement | null,
): ControlHolderCase {
  const holder = new ControlHolder();
  holder.shadowRoot!.append(control);

  return {
    content: target ? [holder, target] : [holder],
    target,
    loaded:
      control instanceof HTMLIFrameElement
        ? new Promise((resolve) => {
            control.addEventListener('load', resolve, { once: true });
          })
        : Promise.resolve(),
  };
}

/**
 * What a dialog or a sheet focuses at its opening when its first slotted element
 * takes no focus and has a control in its shadow tree (#1219).
 */
export const CONTROL_HOLDER_CASES: ReadonlyArray<
  readonly [name: string, create: () => ControlHolderCase]
> = [
  [
    'the button after a page’s element that has a button in it',
    () => createControlHolderCase(createButton(), createButton()),
  ],
  [
    'the button after a page’s element that has a frame in it',
    () => {
      const frame = document.createElement('iframe');
      frame.srcdoc = '<!doctype html><input>';

      return createControlHolderCase(frame, createButton());
    },
  ],
  [
    'the dialog around a page’s element alone that has a button in it',
    () => createControlHolderCase(createButton(), null),
  ],
];

export type TextFieldCase = Readonly<{
  /** The elements to slot: the text field, then a button. */
  content: readonly HTMLElement[];
  field: HTMLElement;
  /** The `focus` and `blur` events that the text field has had. */
  events: readonly string[];
}>;

/** A text field to slot before a button, and its record of the focus. */
export function createTextFieldCase(): TextFieldCase {
  const field = document.createElement('mx-text-field');
  const events: string[] = [];

  for (const type of ['focus', 'blur']) {
    field.addEventListener(type, () => {
      events.push(type);
    });
  }

  return { content: [field, createButton()], field, events };
}
