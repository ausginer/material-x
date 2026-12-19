/**
 * The extended FABs of an entry's own rows in _Variants_ (`repo:RD-191`
 * property 3). Each is closed at first. It opens while a pointer that can
 * hover is over it or while it has the keyboard's focus, and closes after. A
 * touch can't hover, so a press by touch opens it and the next one closes it.
 */
export function setUpUnfolding(document: Document): void {
  for (const fab of document.querySelectorAll<HTMLElement>(
    '.entry-row mx-fab[extended]',
  )) {
    let isHovered = false;
    let isFocused = false;
    let isPressed = false;
    // The pointer of the last press, which the `click` after it reads. A
    // keyboard's `click` has none.
    let pressedBy = '';

    const update = () => {
      fab.setAttribute(
        'extended',
        isHovered || isFocused || isPressed ? 'open' : 'closed',
      );
    };

    fab.addEventListener('pointerenter', ({ pointerType }) => {
      isHovered = pointerType !== 'touch';
      update();
    });
    fab.addEventListener('pointerleave', () => {
      isHovered = false;
      update();
    });
    // A press focuses the FAB too, and only the keyboard's focus is visible.
    // In Chromium the host doesn't match `:focus-visible`, and the native
    // button in its root, which takes the focus, does.
    fab.addEventListener('focusin', () => {
      isFocused = !!fab.shadowRoot!.activeElement?.matches(':focus-visible');
      update();
    });
    fab.addEventListener('focusout', () => {
      isFocused = false;
      update();
    });
    fab.addEventListener('pointerdown', ({ pointerType }) => {
      pressedBy = pointerType;
    });
    fab.addEventListener('click', () => {
      if (pressedBy === 'touch') {
        isPressed = !isPressed;
        update();
      }

      pressedBy = '';
    });
  }
}
