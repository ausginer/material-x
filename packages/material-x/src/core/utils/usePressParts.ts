const givenClicks = new WeakSet<Event>();

/**
 * Whether `giveClickToParent` dispatched the `click`. Such a `click` is a
 * press's, although a script dispatched it, and nothing in the event says so.
 */
export function isGivenClick(event: Event): boolean {
  return givenClicks.has(event);
}

/**
 * Gives the host's parent the `click` of a press that isn't the host's. The
 * `click` that the host got is stopped and cancelled, and the parent gets one
 * with the same values. The host's capture listener for `click` calls it.
 *
 * A parent that reports its own activation as a `click` on itself asks
 * `isGivenClick`, and gives such a `click` to its own parent in the same way.
 */
export function giveClickToParent(host: HTMLElement, event: MouseEvent): void {
  event.stopImmediatePropagation();
  // An ancestor's own action, such as a `<summary>`'s, runs for a stopped
  // click too, and would run again for the parent's.
  event.preventDefault();
  const click = new PointerEvent('click', event);
  givenClicks.add(click);
  // A capture listener above the host may have removed it.
  host.parentNode?.dispatchEvent(click);
}

/**
 * Gives the host's parent the `click` of a press that starts in one part of the
 * host and ends in another (`repo:RD-227`). The parts are each of `controls`,
 * which are elements of the host's shadow tree, and the rest of the host.
 *
 * The browser gives such a `click` to the nearest common ancestor of the two
 * places, as it gives the one of a press on the rest of the host, so the
 * `click` alone doesn't tell the two apart.
 *
 * Call it before the host gets another `click` listener. A listener on the host
 * hears a `click` that is given away only when the page added it in the capture
 * phase before the host's constructor ran, as it can on an element that isn't
 * upgraded yet.
 *
 * A `click` that no press made stays the host's: a script's, and the one that
 * the browser fires for a key or an access key.
 */
export function usePressParts(
  host: HTMLElement,
  controls: readonly Element[],
): void {
  // The part where the press started: a control, `undefined` for the rest of
  // the host, and `null` when the host saw no start.
  let start: Element | null | undefined = null;
  let isAcross = false;

  const trackPress = (event: MouseEvent) => {
    // The other buttons make no `click`, and can be pressed during the press.
    if (event.button !== 0) {
      return;
    }

    const path = event.composedPath();
    const part = controls.find((control) => path.includes(control));

    if (event.type === 'mousedown') {
      start = part;
    } else {
      isAcross = start !== null && part !== start;
      start = null;
    }
  };

  host.addEventListener('mousedown', trackPress, { capture: true });
  host.addEventListener('mouseup', trackPress, { capture: true });
  // A press's click has the number of presses as its `detail`, and an access
  // key's has 0.
  host.addEventListener(
    'click',
    (event) => {
      if (
        isAcross &&
        event.isTrusted &&
        event.detail > 0 &&
        // A disabled control hides the start and the end of a press on it.
        !host.hasAttribute('disabled')
      ) {
        // The answer is this press's alone: a listener of the page's above the
        // host can hide the next one's start and end.
        isAcross = false;
        giveClickToParent(host, event);
      }
    },
    { capture: true },
  );
}
