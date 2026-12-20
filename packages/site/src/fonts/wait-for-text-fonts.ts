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
 */
export function waitForTextFonts(
  rulesId: string,
  fonts: readonly string[],
): void {
  const root = document.documentElement;
  const rules = document.querySelector<HTMLStyleElement>(`#${rulesId}`)!;

  root.dataset['fonts'] = 'waiting';

  const indicator = setTimeout(() => {
    root.dataset['fonts'] = 'late';
  }, 200);
  // The limit and the fonts each end the wait, and a second end changes
  // nothing.
  const end = () => {
    clearTimeout(indicator);
    clearTimeout(limit);
    delete root.dataset['fonts'];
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
