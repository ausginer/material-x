import { beforeAll, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import '../../src/divider/divider.ts';
import '../../src/icon/icon.ts';
import '../../src/menu/menu.ts';
import { nextFrame, whenFontsReady } from '../browser.ts';
import menuIconsFontUrl from '../support/fonts/menu-icons.ttf?url';

/** The family of `menu-icons.ttf`, which holds the glyphs that `MENU` names. */
const ICON_FAMILY = 'Menu Icons';

/**
 * A menu with icons, supporting text, trailing text, a disabled item and a
 * separator. The menu is in the top layer, so the row captures the menu
 * itself, placed by an outer rule at the viewport's start.
 */
const MENU = `
  <mx-menu-item><mx-icon slot="lead">content_cut</mx-icon>Cut<span slot="trail">⌘X</span></mx-menu-item>
  <mx-menu-item><mx-icon slot="lead">content_copy</mx-icon>Copy<span slot="support">To the clipboard</span><span slot="trail">⌘C</span></mx-menu-item>
  <mx-menu-item><mx-icon slot="lead">content_paste</mx-icon>Paste<mx-icon slot="trail">chevron_right</mx-icon></mx-menu-item>
  <mx-divider role="separator"></mx-divider>
  <mx-menu-item disabled><mx-icon slot="lead">delete</mx-icon>Delete<span slot="support">Not available</span></mx-menu-item>`;

describe('mx-menu visual regression', () => {
  beforeAll(async () => {
    const icons = new FontFace(ICON_FAMILY, `url(${menuIconsFontUrl})`);
    document.fonts.add(await icons.load());
  });

  it.each(['standard', 'vibrant'])(
    'should match the %s menu',
    async (color) => {
      const menu = document.createElement('mx-menu');
      menu.dataset['testid'] = 'menu';
      menu.style.cssText = `inset: 16px auto auto 16px; inline-size: 280px; --md-icon-font: ${ICON_FAMILY};`;
      menu.innerHTML = MENU;

      if (color === 'vibrant') {
        menu.setAttribute('color', 'vibrant');
      }

      document.body.append(menu);

      const toggled = new Promise((resolve) => {
        menu.addEventListener('toggle', resolve, { once: true });
      });

      menu.showPopover();
      // Opening focuses the first item, so the blur waits for it.
      await toggled;

      for (const animation of menu.getAnimations()) {
        animation.finish();
      }

      (document.activeElement as HTMLElement | null)?.blur();
      await whenFontsReady();
      await nextFrame();

      await expect
        .element(page.getByTestId('menu'))
        .toMatchScreenshot(`menu-${color}.png`);
    },
  );
});
