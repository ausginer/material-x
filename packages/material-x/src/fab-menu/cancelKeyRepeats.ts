/**
 * Makes a held Enter or Space press `button` at most once, wherever the key was
 * first pressed. A native button acts at each repeat of Enter.
 */
export function cancelKeyRepeats(button: HTMLElement): void {
  // The other keys repeat: a held Tab moves focus on from the button.
  const cancelRepeat = (event: KeyboardEvent) => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
    }
  };

  button.addEventListener('keydown', cancelRepeat);
  // When the page stops a repeat's `keydown`, only its `keypress` reaches the
  // button.
  button.addEventListener('keypress', cancelRepeat);
}
