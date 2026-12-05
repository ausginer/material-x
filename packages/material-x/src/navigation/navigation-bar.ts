import type { EmptyObject } from 'type-fest';
import { NavigationCore } from './NavigationCore.ts';
import barStyles from './styles/bar/main.css.ts' with { type: 'css' };

export type { NavigationLayout } from './navigation-context.ts';
export type { NavigationCoreProperties as NavigationBarProperties } from './NavigationCore.ts';
export type NavigationBarEvents = EmptyObject;
export type NavigationBarCSSProperties = Readonly<{
  '--md-navigation-bar-container-color'?: string;
}>;

/**
 * @tag mx-navigation-bar
 *
 * @summary Navigation bars let people switch between a page's main
 * destinations in compact and medium windows.
 *
 * @description
 * The bar is a `navigation` landmark: name it with `aria-label`. It is as wide
 * as its containing block and doesn't position itself, so the page places it
 * at the window's bottom. The page also selects the item of the current
 * destination, and sets `layout` by its own window size class: vertical items
 * in a compact window, horizontal ones in a medium window.
 *
 * @attr {"horizontal"} layout - Lays the items out horizontally, with the icon
 * beside the label. Omit for vertical items, with the label below the icon.
 *
 * @slot - The `mx-navigation-item` elements.
 *
 * @cssprop --md-navigation-bar-container-color - Overrides the container color.
 */
export default class NavigationBar extends NavigationCore {
  constructor() {
    super([barStyles]);
  }
}

customElements.define('mx-navigation-bar', NavigationBar);

declare global {
  interface HTMLElementTagNameMap {
    'mx-navigation-bar': NavigationBar;
  }
}
