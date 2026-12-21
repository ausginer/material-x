import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals } from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject, Simplify } from 'type-fest';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import type {
  FloatingToolbarLike,
  FloatingToolbarLikeProps,
} from './floating-toolbar-like.ts';
import template from './floating-toolbar.tpl.html' with { type: 'html' };
import floatingStyles from './styles/floating/main.css.ts' with { type: 'css' };
import type { ToolbarLike, ToolbarLikeProps } from './toolbar-like.ts';
import { ToolbarCore } from './ToolbarCore.ts';

export type { ToolbarLayout } from './floating-toolbar-like.ts';
export type { ToolbarColor } from './toolbar-like.ts';
export type FloatingToolbarProperties = Simplify<
  ToolbarLikeProps & FloatingToolbarLikeProps
>;
export type FloatingToolbarEvents = EmptyObject;
export type FloatingToolbarCSSProperties = EmptyObject;

const FloatingToolbarConstructor: Composed<
  typeof ToolbarCore,
  [typeof ToolbarLike, typeof FloatingToolbarLike]
> = compose(ToolbarCore);

function isVertical(host: Element): boolean {
  return host.getAttribute('layout') === 'vertical';
}

/**
 * The toolbar is a `toolbar`, with the orientation of its `layout`: name it
 * with `aria-label` or `aria-labelledby`. Tab enters it at the button that
 * had focus last, or at the first one, and leaves it. The arrows of its axis
 * move through its buttons and wrap: `ArrowLeft` and `ArrowRight`,
 * mirrored in right-to-left text, when it is horizontal, and `ArrowUp` and
 * `ArrowDown` when it is vertical. `Home` and `End` move to the first and
 * the last. Every other control in it, the FAB included, is a tab stop of its
 * own and keeps its own keys. A disabled button, and one with `hidden`, are
 * skipped.
 *
 * It is as large as its content and doesn't position itself: the page places
 * it over its content. A button in it that neither it nor its group gives a
 * `color` takes the toolbar's colors, and a FAB with neither `color` nor
 * `tonal` takes the toolbar's FAB colors. Every FAB in it takes the toolbar's
 * lower elevation.
 *
 * @tag mx-floating-toolbar
 *
 * @summary Floating toolbars hold contextual actions over a page's content.
 *
 * @attr {"standard"|"vibrant"} color - The color set: `vibrant` for more
 * emphasis. Without the attribute, `standard`.
 * @attr {"horizontal"|"vertical"} layout - The axis of the items. Without the
 * attribute, `horizontal`.
 *
 * @slot - The toolbar's content: buttons, icon buttons and other controls.
 * @slot fab - One `mx-fab` or `mx-link-fab`, after the container.
 *
 * @csspart container - The toolbar's surface, which holds the content.
 */
export default class FloatingToolbar extends FloatingToolbarConstructor {
  constructor() {
    super(template, [elevationStyles, floatingStyles], (host) =>
      isVertical(host) ? 'vertical' : 'horizontal',
    );

    const innards = internals(this);
    innards.ariaOrientation = 'horizontal';

    useAttributes(this, {
      layout: () => {
        innards.ariaOrientation = isVertical(this) ? 'vertical' : 'horizontal';
      },
    });
  }
}

customElements.define('mx-floating-toolbar', FloatingToolbar);

declare global {
  interface HTMLElementTagNameMap {
    'mx-floating-toolbar': FloatingToolbar;
  }
}
