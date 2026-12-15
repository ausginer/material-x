import '../../src/button/link-button.ts';
import '../../src/top-app-bar/top-app-bar.ts';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import searchIconsFontUrl from '../support/fonts/search-icons.ttf?url';
import {
  createIcon,
  createIconButton,
  createResults,
} from './search.fixtures.ts';

/** The family of `search-icons.ttf`. */
const ICON_FAMILY = 'Search Icons';

/*
 * The page's rules: the icon font, the bar's width and the docked view's
 * anchor, a `<kbd>` hint in the page's font, no caret, which blinks, and the
 * results on the view's surface, as the documentation sets them.
 */
const PAGE_STYLE = `
  .search-fixture { --md-icon-font: '${ICON_FAMILY}'; }
  .search-fixture mx-search-bar::part(impl) { inline-size: 300px; anchor-name: --site-search; }
  .search-fixture mx-search-view::part(impl) { position-anchor: --site-search; }
  .search-fixture mx-search-view::part(field) { caret-color: transparent; }
  .search-fixture mx-list-link-item { --md-list-item-container-color: transparent; }
  .search-fixture kbd { font: 500 12px/16px Roboto, sans-serif; padding: 0 4px; border: 1px solid currentColor; border-radius: 4px; }
`;

type Fixture = Readonly<{
  frame: HTMLElement;
  bar: HTMLElement;
  view: HTMLElementTagNameMap['mx-search-view'];
}>;

/**
 * The board's top bar in a frame as large as the window: a headline, and in
 * `trail` a 300px search bar with a search icon, a hint and a `⌘K` key, a
 * link button and two icon buttons. A search view follows, closed.
 */
async function createFixture(
  dir?: 'rtl',
  layout?: 'docked',
  results = 3,
): Promise<Fixture> {
  const style = document.createElement('style');
  style.textContent = PAGE_STYLE;

  const frame = document.createElement('div');
  frame.className = 'search-fixture';
  frame.dataset['testid'] = 'frame';
  frame.style.blockSize = '100vh';

  if (dir) {
    frame.dir = dir;
  }

  const appBar = document.createElement('mx-top-app-bar');
  const headline = document.createElement('h1');
  headline.textContent = 'Material X';

  const bar = document.createElement('mx-search-bar');
  bar.slot = 'trail';
  bar.setAttribute('aria-keyshortcuts', 'Meta+K');
  const kbd = document.createElement('kbd');
  kbd.slot = 'trail';
  kbd.setAttribute('aria-hidden', 'true');
  kbd.textContent = '⌘K';
  bar.append(createIcon('icon'), 'Search', kbd);

  const link = document.createElement('mx-link-button');
  link.slot = 'trail';
  link.setAttribute('color', 'text');
  link.setAttribute('href', '#docs');
  link.textContent = 'Docs';

  const theme = createIconButton('trail', 'Theme');
  theme.querySelector('mx-icon')!.textContent = 'dark_mode';
  const more = createIconButton('trail', 'More');
  more.querySelector('mx-icon')!.textContent = 'more_vert';

  appBar.append(headline, bar, link, theme, more);

  const view = document.createElement('mx-search-view');
  view.setAttribute('placeholder', 'Search');

  if (layout) {
    view.setAttribute('layout', layout);
  }

  if (results > 0) {
    const line = document.createElement('p');
    line.setAttribute('role', 'status');
    line.textContent = 'Results';
    line.style.margin = '8px 16px';
    view.append(line, createResults(results));
  }

  frame.append(appBar, view);
  document.body.append(style, frame);
  await whenFontsReady();
  await nextFrame();

  return { frame, bar, view };
}

async function settle(fixture: Fixture): Promise<void> {
  await Promise.all(
    [fixture.bar, fixture.view, ...fixture.frame.querySelectorAll('*')].map(
      async (element) => await settleAnimations(element as HTMLElement),
    ),
  );
  await whenFontsReady();
  await nextFrame();
}

/**
 * V3: the docked view open on the bar, with the text `but` typed, in a page
 * scrolled to the frame's top.
 */
async function openDocked(): Promise<Fixture> {
  await page.viewport(1200, 800);
  const fixture = await createFixture(undefined, 'docked');
  fixture.view.prepend(createIcon('lead'));
  fixture.view.append(createIconButton('trail', 'Clear'));

  // The body's padding makes the page taller than the window, so a screenshot
  // scrolls the page to the frame's top. An open docked view stays in place
  // while the page scrolls, and the bar would move from under it. So the page
  // is scrolled there before the view opens, and the top app bar has the
  // colour of its state `scrolled` by then.
  fixture.frame.scrollIntoView({ block: 'start', behavior: 'instant' });
  const appBar = fixture.frame.querySelector('mx-top-app-bar')!;
  await expect.poll(() => appBar.matches(':state(scrolled)')).toBe(true);
  await settleAnimations(appBar);

  fixture.view.showModal();
  await userEvent.keyboard('but');
  // A field without focus draws no caret. Forced colors force `caret-color`,
  // so the page's transparent caret doesn't hide it in V6.
  fixture.view.shadowRoot!.querySelector<HTMLElement>('.field')!.blur();
  await settle(fixture);
  return fixture;
}

describe('mx-search-bar and mx-search-view visual regression', () => {
  beforeAll(async () => {
    const icons = new FontFace(ICON_FAMILY, `url(${searchIconsFontUrl})`);
    document.fonts.add(await icons.load());
  });

  afterEach(async () => {
    scrollTo({ top: 0, behavior: 'instant' });
    await commands.emulateForcedColors(false);
    await page.viewport(1280, 720);
  });

  it('should match the bar in a top app bar', async () => {
    await page.viewport(1000, 200);
    await settle(await createFixture());

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('search-bar.png');
  });

  it('should match the bar in a top app bar right to left', async () => {
    await page.viewport(1000, 200);
    await settle(await createFixture('rtl'));

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('search-bar-rtl.png');
  });

  it('should match a docked view open on the bar', async () => {
    await openDocked();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('search-view-docked.png');
  });

  it('should match a full-screen view', async () => {
    await page.viewport(412, 915);
    const fixture = await createFixture(undefined, undefined, 5);
    fixture.view.prepend(createIconButton('lead', 'Back'));
    fixture.view.showModal();
    await settle(fixture);

    // The full-screen dialog fills the window, past the frame's margins.
    await expect
      .element(
        page.elementLocator(fixture.view.shadowRoot!.querySelector('.host')!),
      )
      .toMatchScreenshot('search-view-full-screen.png');
  });

  it('should match the bar in a top app bar in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await page.viewport(1000, 200);
    await settle(await createFixture());

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('search-bar-forced-colors.png');
  });

  it('should match a docked view in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await openDocked();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('search-view-docked-forced-colors.png');
  });
});
