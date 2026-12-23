import { ControlledElement, internals } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { useChildContext } from '../core/utils/useChildContext.ts';
import { useCore } from '../core/utils/useCore.ts';
import panelStyles from './styles/panel/main.css.ts' with { type: 'css' };
import template from './tab-panel.tpl.html' with { type: 'html' };
import { panelContext } from './utils.ts';

export type TabPanelProperties = EmptyObject;
export type TabPanelEvents = EmptyObject;
export type TabPanelCSSProperties = EmptyObject;

/**
 * The panel goes in the slot `panel` of an `mx-tabs`, which pairs it with the
 * `mx-tab` of the same position: the first panel with the first tab, and so
 * on. It is rendered only while its tab is selected, and is labelled by its
 * tab. It takes no tab stop of its own: give a panel that holds nothing that
 * takes focus `tabindex="0"`.
 *
 * @tag mx-tab-panel
 *
 * @summary The content that a tab of an `mx-tabs` shows.
 *
 * @slot - The panel's content.
 */
export default class TabPanel extends ControlledElement {
  constructor() {
    super();

    useCore(this, [template], { role: 'tabpanel' }, [panelStyles]);
    const innards = internals(this);

    useChildContext(this, panelContext, {
      tab(value) {
        innards.ariaLabelledByElements = value ? [value] : null;
      },
      shown(value = false) {
        toggleState(innards, 'tab-selected', value);
      },
    });
  }
}

customElements.define('mx-tab-panel', TabPanel);

declare global {
  interface HTMLElementTagNameMap {
    'mx-tab-panel': TabPanel;
  }
}
