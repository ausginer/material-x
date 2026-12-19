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
 * When the wait ends, the element that the address's fragment names is put
 * back at the place in the window where the browser's last scroll during the
 * wait left it (#860). That scroll is the browser's scroll to the element, or
 * its restore of the visitor's place on a reload or a return. The browser made
 * it while the page was laid out in the fallback fonts, and WebKit keeps the
 * scroll position when the fonts change the height of what is above the
 * element. Nothing moves when the visitor has scrolled, touched, clicked or
 * pressed a key, or when the page has scrolled since that scroll's event: so
 * Chromium, which restores the place again at the `load` event, keeps it.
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
  // Where `:target` is in the window, and `scrollY`, at the last scroll event
  // of the wait.
  let targetTop: number | undefined;
  let scrolledTo = 0;

  for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) {
    addEventListener(type, onInput, {
      capture: true,
      passive: true,
      signal: input.signal,
    });
  }

  addEventListener(
    'scroll',
    () => {
      scrolledTo = scrollY;
      targetTop = document
        .querySelector(':target')
        ?.getBoundingClientRect().top;
    },
    { passive: true, signal: input.signal },
  );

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

    if (!hasInput && targetTop !== undefined && scrollY === scrolledTo) {
      scrollBy(
        0,
        document.querySelector(':target')!.getBoundingClientRect().top -
          targetTop,
      );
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
