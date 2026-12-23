import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject, Simplify } from 'type-fest';
import type {
  DockedToolbarLike,
  DockedToolbarLikeProps,
} from './docked-toolbar-like.ts';
import template from './docked-toolbar.tpl.html' with { type: 'html' };
import dockedStyles from './styles/docked/main.css.ts' with { type: 'css' };
import type { ToolbarLike, ToolbarLikeProps } from './toolbar-like.ts';
import { ToolbarCore } from './ToolbarCore.ts';

export type { ToolbarArrangement } from './docked-toolbar-like.ts';
export type { ToolbarColor } from './toolbar-like.ts';
export type DockedToolbarProperties = Simplify<
  ToolbarLikeProps & DockedToolbarLikeProps
>;
export type DockedToolbarEvents = EmptyObject;
export type DockedToolbarCSSProperties = EmptyObject;

const DockedToolbarConstructor: Composed<
  typeof ToolbarCore,
  [typeof ToolbarLike, typeof DockedToolbarLike]
> = compose(ToolbarCore);

/**
 * The toolbar is a `toolbar`: name it with `aria-label` or
 * `aria-labelledby`. Tab enters it at the button that had focus last, or at
 * the first one, and leaves it. `ArrowLeft` and `ArrowRight` move through
 * its buttons, mirrored in right-to-left text, and wrap, and `Home` and
 * `End` move to the first and the last. Every other control in it, such as
 * a text field, a button group or a split button, is a tab stop of its own
 * and keeps its own keys. A disabled button, and one with `hidden`, are
 * skipped.
 *
 * It is as wide as its containing block and doesn't position itself: the page
 * places it at the window's bottom. A button in it that neither it nor its
 * group gives a `color` takes the toolbar's colors.
 *
 * @tag mx-docked-toolbar
 *
 * @summary Docked toolbars hold a page's global actions at the window's
 * bottom.
 *
 * @attr {"standard"|"vibrant"} color - The color set: `vibrant` for more
 * emphasis. Without the attribute, `standard`.
 * @attr {"spaced"|"centered"} arrangement - `spaced` puts the first item at
 * the start and the last at the end, with equal spaces between them, as in a
 * compact window. `centered` puts the items together in the middle, as in a
 * medium window and wider. Without the attribute, `spaced`.
 *
 * @slot - The toolbar's content: buttons, icon buttons and other controls.
 */
export default class DockedToolbar extends DockedToolbarConstructor {
  constructor() {
    super(template, [dockedStyles], () => 'horizontal');
  }
}

customElements.define('mx-docked-toolbar', DockedToolbar);

declare global {
  interface HTMLElementTagNameMap {
    'mx-docked-toolbar': DockedToolbar;
  }
}
