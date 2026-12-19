/**
 * Safari's setup file: the scroll bars, and the window, for which see
 * `safari-window.ts`.
 */
import { beforeAll } from 'vitest';
import { commands, page } from 'vitest/browser';

declare module 'vitest/browser' {
  interface BrowserCommands {
    fitSafariWindow(allowsCut: boolean): Promise<void>;
  }
}

/**
 * Fails where a scroll bar takes space in the page, as macOS draws it for a
 * mouse. In the other engines that the tests run it takes none (`repo:RD-12`
 * property 10).
 */
function requireOverlayScrollBars(): void {
  const box = document.createElement('div');
  box.style.cssText = 'width: 100px; height: 100px; overflow: scroll;';
  document.body.append(box);
  const width = box.offsetWidth - box.clientWidth;
  box.remove();

  if (width > 0) {
    throw new Error(
      `Safari's scroll bars take ${width}px of a page. Set macOS's "Show scroll bars" to "When scrolling" (defaults write -g AppleShowScrollBars -string WhenScrolling) and restart Safari`,
    );
  }
}

const setViewport = page.viewport.bind(page);

// The provider gives the window the frame's size, so the window shows less of
// the frame than its height.
page.viewport = async (width, height) => {
  await setViewport(width, height);
  await commands.fitSafariWindow(true);
};

beforeAll(async () => {
  requireOverlayScrollBars();
  await commands.fitSafariWindow(false);
});
