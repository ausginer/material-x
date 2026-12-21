import { setOwnARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Selectable,
  SelectableProps,
} from '@ydinjs/core/traits/selectable.js';
import type { EmptyObject } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import type { FocusForwarding } from '../core/traits/focus-forwarding.ts';
import template from './tab.tpl.html' with { type: 'html' };
import { useTabBehavior, useTabCore } from './TabCore.ts';
import { tabParts } from './utils.ts';

export type TabProperties = SelectableProps;
export type TabEvents = EmptyObject;
export type TabCSSProperties = EmptyObject;

const TabConstructor: Composed<
  ControlledElementConstructor,
  [typeof Selectable, typeof FocusForwarding]
> = compose(ControlledElement);

/**
 * The tab belongs in an `mx-tabs`, which lays it out, pairs it with the
 * `mx-tab-panel` of the same position and makes its tabs one tab stop. The
 * page selects the tab in a `click` handler, and the tab never changes
 * `selected` itself. A tab that shows only an icon takes an `aria-label`.
 *
 * @tag mx-tab
 *
 * @summary A tab of an `mx-tabs`: a button that shows its panel when the page
 * selects it.
 *
 * @attr {boolean} selected - Shows the tab as selected, shows its panel and
 * gives its button `aria-selected="true"`.
 *
 * @slot - The label.
 * @slot icon - An `mx-icon`. A primary tab places it above the label, and a
 * secondary one before it.
 * @slot badge - An `mx-badge`. On a primary tab with an icon, it overlaps the
 * icon's top trailing corner. Otherwise it follows the label. It is read after
 * the label.
 *
 * @csspart impl - The native button.
 *
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
 * element itself never does.
 */
@withParts($ripple)
export default class Tab extends TabConstructor {
  constructor() {
    super();

    const root = useTabCore(this, template);
    const button = root.querySelector<HTMLButtonElement>('.host')!;

    const part = useTabBehavior(
      this,
      button,
      root.querySelector<HTMLElement>('.indicator')!,
      root.querySelector<HTMLElement>('.ripple')!,
      root.querySelectorAll('slot'),
      tabParts,
      (selected) => {
        setOwnARIA(button, 'aria-selected', String(selected));
      },
    );

    part.setPanel = (panel) => {
      button.ariaControlsElements = panel ? [panel] : null;
    };
  }
}

customElements.define('mx-tab', Tab);

declare global {
  interface HTMLElementTagNameMap {
    'mx-tab': Tab;
  }
}
