import { Bool } from '@ydinjs/core/attribute.js';
import { setOwnARIA, useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Linkable,
  useLinkable,
  type LinkableProps,
} from '@ydinjs/core/traits/linkable.js';
import type {
  Selectable,
  SelectableProps,
} from '@ydinjs/core/traits/selectable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject, Simplify } from 'type-fest';
import { useRipple, $ripple } from '../core/animations/ripple/ripple.ts';
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { Holder } from '../core/utils/Holder.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useConnectionAnnouncement } from '../core/utils/useConnectionAnnouncement.ts';
import { useCore } from '../core/utils/useCore.ts';
import template from './navigation-item.tpl.html' with { type: 'html' };
import itemStyles from './styles/item/main.css.ts' with { type: 'css' };
import { navigationItems } from './utils.ts';

export type NavigationItemProperties = Simplify<
  LinkableProps & SelectableProps
>;
export type NavigationItemEvents = EmptyObject;
export type NavigationItemCSSProperties = Readonly<{
  '--md-navigation-item-selected-icon-variation'?: string;
}>;

const NavigationItemConstructor: Composed<
  ControlledElementConstructor,
  [typeof Linkable, typeof Selectable, typeof FocusForwarding]
> = compose(ControlledElement);

/**
 * The item belongs in an `mx-navigation-bar` or an `mx-navigation-rail`, which
 * lays it out and gives it its colours. It needs `href`, a label and an icon.
 * Enter follows the link and Space doesn't, as for any link. The page selects
 * the item of the current destination, and the item never changes `selected`
 * itself.
 *
 * @tag mx-navigation-item
 *
 * @summary A destination of a navigation bar or a navigation rail: a link with
 * an icon and a label.
 *
 * @attr {string} href - The destination's URL.
 * @attr {string} target - Navigation target (for example `_blank`).
 * @attr {boolean} selected - Shows the item as the current destination, and
 * gives the link `aria-current="page"`. An `aria-current` of the host comes
 * first.
 *
 * @slot - The label.
 * @slot icon - The icon, an `mx-icon`. While the item is selected, the icon
 * takes the variation of `--md-navigation-item-selected-icon-variation`.
 * @slot badge - An `mx-badge`. It overlaps the icon's top trailing corner,
 * except in an expanded `mx-navigation-rail`, where it follows the label. It is
 * read after the label.
 *
 * @csspart impl - The native anchor.
 *
 * @cssstate focus-visible - The native link matches `:focus-visible`, which the
 * element itself never does.
 *
 * @cssprop --md-navigation-item-selected-icon-variation - The selected icon's
 * `font-variation-settings`, `'FILL' 1` by default. Set it for an icon font
 * that has no fill axis.
 */
@withParts($ripple)
export default class NavigationItem extends NavigationItemConstructor {
  constructor() {
    super();

    const root = useCore(this, [template], {}, [itemStyles], {
      delegatesFocus: true,
    });
    const anchor = root.querySelector<HTMLAnchorElement>('.host')!;
    const indicator = root.querySelector<HTMLElement>('.indicator')!;
    const innards = internals(this);

    useARIA(this, anchor, withoutReferences);
    useARIAReferences(this, [anchor], [anchor]);
    useLinkable(this, anchor);
    useFocusForwarding(this, anchor);
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!, indicator);

    useAttributes(this, {
      selected: via(Bool, (_, newValue) => {
        toggleState(innards, 'selected', newValue);
        setOwnARIA(anchor, 'aria-current', newValue ? 'page' : null);
      }),
    });

    // A container finds the item by it, and lays it out.
    navigationItems.set(this, { holder: new Holder() });
    useConnectionAnnouncement(this);
  }
}

customElements.define('mx-navigation-item', NavigationItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-navigation-item': NavigationItem;
  }
}
