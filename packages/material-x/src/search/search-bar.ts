import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import { useRipple, $ripple } from '../core/animations/ripple/ripple.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { nativeElements } from '../core/utils/nativeElements.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useCore } from '../core/utils/useCore.ts';
import template from './search-bar.tpl.html' with { type: 'html' };
import styles from './styles/bar/main.css.ts' with { type: 'css' };

export type SearchBarProperties = EmptyObject;
export type SearchBarEvents = EmptyObject;
export type SearchBarCSSProperties = EmptyObject;

const SearchBarConstructor: Composed<
  ControlledElementConstructor,
  [typeof FocusForwarding]
> = compose(ControlledElement);

/**
 * The bar is a button with `aria-haspopup="dialog"`. It doesn't open a view by
 * itself: the page calls the view's `showModal()` on the bar's `click`. The
 * hinted text names the button, unless the bar has `aria-label` or
 * `aria-labelledby`. Give a keyboard shortcut as
 * `aria-keyshortcuts`, and hide a hint of it in `trail` with `aria-hidden`.
 *
 * In a block container the bar is as wide as the container, up to 720px. Set
 * another width on its part `impl`.
 *
 * @tag mx-search-bar
 *
 * @summary Search bars are an entry point to search: a button that opens the
 * page's `mx-search-view`.
 *
 * @slot - The hinted search text, which names the button.
 * @slot icon - The leading icon, such as a search icon.
 * @slot trail - Trailing content that isn't interactive, such as a keyboard
 * hint.
 *
 * @csspart impl - The native button element.
 *
 * @event click - Fired when the bar is activated.
 */
@withParts($ripple)
export default class SearchBar extends SearchBarConstructor {
  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles], {
      delegatesFocus: true,
    });

    const target = root.querySelector<HTMLButtonElement>('.host')!;

    useARIA(this, target, withoutReferences);
    const resolveReferences = useARIAReferences(this, [target], [target]);
    useEvents(this, { focus: resolveReferences }, target);
    useFocusForwarding(this, target);
    nativeElements.set(this, target);
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!, target);
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));
  }
}

customElements.define('mx-search-bar', SearchBar);

declare global {
  interface HTMLElementTagNameMap {
    'mx-search-bar': SearchBar;
  }
}
