type Control = HTMLInputElement | HTMLTextAreaElement;

/** What the user entered in a control, with its selection. */
export type Edit = Readonly<
  Pick<
    Control,
    'value' | 'selectionStart' | 'selectionEnd' | 'selectionDirection'
  >
>;

/**
 * The value that the user entered in `control`, which the component finds in
 * its declarative root, before the host upgraded. It is `undefined` when there
 * is no such control, or when the control holds the value that its default
 * value gives it. Call it before the host attaches its own root, which discards
 * the control.
 *
 * The control's default value is written to its value and compared, because
 * the engine sanitizes it as it did at the parse: a range without a `value`
 * has its midpoint, and an `email` drops the spaces around it.
 */
export function readEdit(
  control: Control | null | undefined,
): Edit | undefined {
  if (!control) {
    return undefined;
  }

  // What the user entered, which the write below replaces.
  const edit: Edit = {
    value: control.value,
    selectionStart: control.selectionStart,
    selectionEnd: control.selectionEnd,
    selectionDirection: control.selectionDirection,
  };
  control.value = control.defaultValue;

  return control.value === edit.value ? undefined : edit;
}
