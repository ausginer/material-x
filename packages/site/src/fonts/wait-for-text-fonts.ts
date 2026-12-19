/**
 * Keeps the page undrawn until each of `fonts` has loaded or failed, and for
 * at most 3 s (`repo:RD-183` properties 4 to 7). The layout inlines this
 * function's source in the head, after the style element `rulesId` that holds
 * the fonts' rules, so it refers to nothing outside itself.
 *
 * The root's `data-fonts` marks the wait, and `chrome.styles.css` hides the
 * page by it. It is `waiting` at first, and `late` from 200 ms on, which shows
 * the loading indicator. The end of the wait removes it, because the build
 * refuses a page whose attributes a script has changed.
 *
 * After 3 s the rules stop applying, so a font that comes later doesn't move
 * the text.
 *
 * When the wait ends, the element that the address's fragment names is
 * scrolled into view again, unless the visitor has scrolled, touched, clicked
 * or pressed a key (#860). The browser scrolled to it while the page was laid out in the
 * fallback fonts, and WebKit keeps that scroll when the fonts change the
 * height of what is above it.
 */
export function waitForTextFonts(
  rulesId: string,
  fonts: readonly string[],
): void {
  const root = document.documentElement;
  const rules = document.querySelector<HTMLStyleElement>(`#${rulesId}`)!;

  root.dataset['fonts'] = 'waiting';

  const input = new AbortController();
  let hasInput = false;
  const onInput = () => {
    hasInput = true;
  };

  for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) {
    addEventListener(type, onInput, {
      capture: true,
      passive: true,
      signal: input.signal,
    });
  }

  const indicator = setTimeout(() => {
    root.dataset['fonts'] = 'late';
  }, 200);
  // The limit and the fonts each end the wait, and only the first counts.
  const end = () => {
    if (input.signal.aborted) {
      return;
    }

    input.abort();
    clearTimeout(indicator);
    clearTimeout(limit);
    delete root.dataset['fonts'];

    if (!hasInput) {
      document.querySelector(':target')?.scrollIntoView();
    }
  };
  const limit = setTimeout(() => {
    rules.sheet!.disabled = true;
    end();
  }, 3000);

  // One font's failure doesn't end the wait for the others.
  void Promise.allSettled(fonts.map((font) => document.fonts.load(font))).then(
    end,
  );
}
