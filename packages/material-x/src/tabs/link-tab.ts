import { setOwnARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  ControlledElement,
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
import type { EmptyObject, Simplify } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import type { FocusForwarding } from '../core/traits/focus-forwarding.ts';
import template from './link-tab.tpl.html' with { type: 'html' };
import { useTabBehavior, useTabCore } from './TabCore.ts';
import { linkTabParts } from './utils.ts';

export type LinkTabProperties = Simplify<LinkableProps & SelectableProps>;
export type LinkTabEvents = EmptyObject;
export type LinkTabCSSProperties = EmptyObject;

const LinkTabConstructor: Composed<
  ControlledElementConstructor,
  [typeof Linkable, typeof Selectable, typeof FocusForwarding]
> = compose(ControlledElement);

/**
 * The tab belongs in an `mx-link-tabs`, which lays it out and makes its tabs
 * one tab stop. Enter follows the link and Space doesn't, as for any link. The
 * page selects the tab of the current destination, and the tab never changes
 * `selected` itself. For a section of the same page, give the host
 * `aria-current="true"`. A tab that shows only an icon takes an `aria-label`.
 *
 * @tag mx-link-tab
 *
 * @summary A tab of an `mx-link-tabs`: a link to a destination, which the page
 * selects while it is current.
 *
 * @attr {string} href - The destination's URL.
 * @attr {string} target - Navigation target (for example `_blank`).
 * @attr {boolean} selected - Shows the tab as selected, and gives its link
 * `aria-current="page"`. An `aria-current` of the host comes first.
 *
 * @slot - The label.
 * @slot icon - An `mx-icon`. A primary tab places it above the label, and a
 * secondary one before it.
 * @slot badge - An `mx-badge`. On a primary tab with an icon, it overlaps the
 * icon's top trailing corner. Otherwise it follows the label. It is read after
 * the label.
 *
 * @csspart impl - The native anchor.
 *
 * @cssstate focus-visible - The native link matches `:focus-visible`, which the
 * element itself never does.
 */
@withParts($ripple)
export default class LinkTab extends LinkTabConstructor {
  constructor() {
    super();

    const root = useTabCore(this, template);
    const anchor = root.querySelector<HTMLAnchorElement>('.host')!;

    useLinkable(this, anchor);
    useTabBehavior(
      this,
      anchor,
      root.querySelector<HTMLElement>('.indicator')!,
      root.querySelector<HTMLElement>('.ripple')!,
      root.querySelectorAll('slot'),
      linkTabParts,
      (selected) => {
        setOwnARIA(anchor, 'aria-current', selected ? 'page' : null);
      },
    );
  }
}

customElements.define('mx-link-tab', LinkTab);

declare global {
  interface HTMLElementTagNameMap {
    'mx-link-tab': LinkTab;
  }
}
