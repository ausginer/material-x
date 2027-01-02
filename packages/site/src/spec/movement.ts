/**
 * The movement of the page to the place of a link that stays on it
 * (`repo:RD-294` property 9). The browser's own smooth scroll can't do it: it
 * misses a heading when an image loads on the way, and in Chromium it goes on
 * after Back.
 */

/** Material's `md.sys.motion.duration.long2`, in milliseconds. */
const DURATION = 500;

/** How much of the way is shown, in heights of the window. */
const SHOWN_WINDOWS = 2;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let movement: AbortController | undefined;

/** Leaves the page where it is on the way. */
export function stopMovement(): void {
  movement?.abort();
}

/**
 * Follows a link to the element of this page that `hash` names, and moves the
 * page there. The reader ends the movement with a wheel, a touch or a key, and
 * so does each step of the history.
 */
export function moveTo(hash: string): void {
  stopMovement();

  const from = scrollY;
  // The browser adds the step to the history, keeps the place of the press for
  // Back and sets the place from which Tab goes on.
  location.assign(hash);

  if (reducedMotion.matches) {
    return;
  }

  const shown = SHOWN_WINDOWS * innerHeight;
  const way = Math.max(-shown, Math.min(shown, from - scrollY));
  const target = document.getElementById(hash.slice(1))!;
  const controller = new AbortController();
  const { signal } = controller;
  let start: number | undefined;

  const draw = (now: number) => {
    if (signal.aborted) {
      return;
    }

    // The time of the first frame, which can be earlier than the press's.
    start ??= now;

    // Material's standard decelerate easing, cubic-bezier(0, 0, 0, 1): at its
    // parameter `t`, the time is t³ and the progress 3t² - 2t³.
    const t = Math.cbrt(Math.min(1, (now - start) / DURATION));

    // An image that loads on the way can change the target's place, so each
    // frame reads it again.
    target.scrollIntoView();
    scrollBy(0, way * (1 - t * t * (3 - 2 * t)));

    if (t < 1) {
      requestAnimationFrame(draw);
    } else {
      controller.abort();
    }
  };

  movement = controller;
  // No frame has been drawn at the target yet.
  scrollBy(0, way);
  requestAnimationFrame(draw);

  for (const type of ['wheel', 'touchstart', 'keydown']) {
    addEventListener(type, stopMovement, {
      capture: true,
      passive: true,
      signal,
    });
  }

  // The link's own step has fired this event already. At Back, it comes before
  // the browser returns to the place.
  navigation.addEventListener('navigate', stopMovement, { signal });
}
