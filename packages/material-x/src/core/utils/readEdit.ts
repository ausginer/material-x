type Control = HTMLInputElement | HTMLTextAreaElement;

/** What the user entered in a control, with its selection. */
export type Edit = Readonly<
  Pick<
    Control,
    'value' | 'selectionStart' | 'selectionEnd' | 'selectionDirection'
  >
>;

/**
 * The value that the user entered in the `.input` control of the host's
 * declarative root before the host upgraded, or `undefined` when the root has
 * none or its control holds the value that its default value gives it. Call it
 * before the host attaches its own root, which discards the control.
 *
 * The control's default value is written to its value and compared, because
 * the engine sanitizes it as it did at the parse: a range without a `value`
 * has its midpoint, and an `email` drops the spaces around it.
 */
export function readEdit(host: HTMLElement): Edit | undefined {
  const control = host.shadowRoot?.querySelector<Control>('.input');

  if (!control) {
    return undefined;
  }

  // What the user entered, which the write below replaces.
  const { value, selectionStart, selectionEnd, selectionDirection } = control;
  control.value = control.defaultValue;

  return control.value === value
    ? undefined
    : { value, selectionStart, selectionEnd, selectionDirection };
}
