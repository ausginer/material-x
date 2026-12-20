/**
 * The extended FABs of an entry's own rows in _Variants_ (`repo:RD-191`
 * property 3). Each is closed at first. It opens while a pointer that can
 * hover is over it or while it has the keyboard's focus, and closes after.
 * Where the pointer can't hover, a press opens it and the next one closes it.
 * A pointer released over it after a press that began elsewhere hovers.
 */
export function setUpUnfolding(document: Document): void {
  for (const fab of document.querySelectorAll<HTMLElement>(
    '.entry-row mx-fab[extended]',
  )) {
    let isHovered = false;
    let isFocused = false;
    let isPressed = false;
    // Whether the last press came from a pointer that wasn't hovering over the
    // FAB, which the `click` after it reads. A keyboard's `click` has no press.
    let togglesOnClick = false;
    // The pointer whose press on the FAB the next `pointerup` can end.
    let pressingPointer: number | undefined;

    const update = () => {
      fab.setAttribute(
        'extended',
        isHovered || isFocused || isPressed ? 'open' : 'closed',
      );
    };

    // A pointer that can't hover, a touch or such a pen, enters the FAB as it
    // touches it, with a button down. A pointer that hovers enters with none,
    // whatever its type.
    fab.addEventListener('pointerenter', ({ buttons }) => {
      isHovered = buttons === 0;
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
    // A touch leaves before its `click`, and in WebKit that `click` reports a
    // mouse, so the press decides.
    fab.addEventListener('pointerdown', ({ pointerId }) => {
      togglesOnClick = !isHovered;
      pressingPointer = pointerId;
    });
    // A pointer that entered with a button held for a press that began outside
    // the FAB, such as a mouse that selects text, is released over it without a
    // press on it, and hovers from then on. A pointer that can't hover lifts
    // after its own press on the FAB. Another pointer can enter during a press,
    // as a mouse follows Chromium's pen, so the press is the pointer's own.
    fab.addEventListener('pointerup', ({ pointerId }) => {
      if (pointerId !== pressingPointer) {
        isHovered = true;
        update();
      }

      pressingPointer = undefined;
    });
    fab.addEventListener('click', () => {
      if (togglesOnClick) {
        isPressed = !isPressed;
        update();
      }

      togglesOnClick = false;
    });
  }
}
