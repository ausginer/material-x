/*
 * The palette icon, which opens the picker in a popover (`repo:RD-170`
 * properties 4, 6 and 7). Its first press loads the picker's module and the
 * schemes, so a page that isn't recoloured loads neither.
 */
import { url } from '../site.ts';
import type { Schemes } from '../theme/schemes.ts';

const palette = document.querySelector<HTMLElement>('mx-icon-button.palette')!;
const popover = document.querySelector<HTMLElement>('#picker')!;

let picker: Promise<void> | undefined;

function isOpen(): boolean {
  return popover.matches(':popover-open');
}

/** The popover's state when the pointer went down, or `undefined`. */
let openAtPointerDown: boolean | undefined;
/** Whether focus was in the popover when it began to close. */
let hadFocus = false;

/*
 * A press outside the popover closes it as the pointer goes up, before the
 * palette icon's `click`. So a press on the icon reads the state that the
 * popover had when the pointer went down: an open popover stays closed.
 */
palette.addEventListener('pointerdown', () => {
  openAtPointerDown = isOpen();
});

palette.addEventListener('click', () => {
  const wasOpen = openAtPointerDown ?? isOpen();
  openAtPointerDown = undefined;

  if (wasOpen) {
    if (isOpen()) {
      popover.hidePopover();
    }

    return;
  }

  picker ??= Promise.all([
    import('./picker.ts'),
    fetch(url('schemes.json')).then(
      async (response) => (await response.json()) as Schemes,
    ),
  ]).then(([{ mountPicker }, schemes]) => {
    mountPicker(popover, schemes);
  });

  // The popover is shown once its controls are defined and show the
  // selection in effect.
  void picker.then(() => {
    if (!isOpen()) {
      popover.showPopover();
      popover.querySelector<HTMLInputElement>('input:checked')!.focus();
    }
  });
});

popover.addEventListener('beforetoggle', (event) => {
  if (event.newState === 'closed') {
    hadFocus = popover.contains(document.activeElement);
  }
});

// Escape, or a press of the icon, returns focus to the icon. A press
// elsewhere leaves focus where the press put it.
popover.addEventListener('toggle', (event) => {
  const open = event.newState === 'open';
  palette.setAttribute('aria-expanded', String(open));

  if (!open && hadFocus) {
    palette.focus();
  }
});
