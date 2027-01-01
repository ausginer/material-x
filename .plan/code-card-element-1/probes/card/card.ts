/*
 * The probe's card: a root with the tab bar, the button, the status and the
 * preview's frame, and everything that the page writes in slots. It is evidence
 * of what the engines do, and not a draft of the site's card.
 */
import {
  useAttributes,
  transfer,
} from '@ydinjs/core/controllers/useAttributes.js';
import { useShadowDOM } from '@ydinjs/core/controllers/useShadowDOM.js';
import { ControlledElement, internals } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import css from './card.styles.css?inline';
import html from './card.tpl.html?raw';

const template = document.createElement('template');
template.innerHTML = html;
const sheet = new CSSStyleSheet();
sheet.replaceSync(css);

/** The tab bar in the root of a card's `mx-tabs`, once that has a root. */
const barOf = (root: ShadowRoot | null) =>
  root?.querySelector('mx-tabs')?.shadowRoot?.querySelector('[part="bar"]');

export default class ProbeCard extends ControlledElement {
  static readonly observedAttributes: readonly string[] = ['label'];

  constructor() {
    super();

    const scrolled = barOf(this.shadowRoot)?.scrollLeft ?? 0;
    const root = useShadowDOM(this, [template], [sheet]);

    if (scrolled) {
      void customElements.whenDefined('mx-tabs').then(() => {
        barOf(root)!.scrollLeft = scrolled;
      });
    }

    const tabsSlot = root.querySelector<HTMLSlotElement>('slot[name="tab"]')!;
    const tabs = () =>
      tabsSlot.assignedElements() as Array<HTMLElement & { selected: boolean }>;

    useAttributes(this, {
      label: transfer(root.querySelector('mx-tabs')!, 'aria-label'),
    });

    for (const [name, slot] of [
      ['tabs', tabsSlot],
      ['preview', root.querySelector<HTMLSlotElement>('slot[name="preview"]')!],
    ] as const) {
      const look = () => {
        toggleState(internals(this), name, slot.assignedElements().length > 0);
      };
      look();
      slot.addEventListener('slotchange', look);
    }

    tabsSlot.addEventListener('click', ({ target }) => {
      for (const tab of tabs()) {
        tab.selected = tab.contains(target as Node);
      }
    });

    root.querySelector('.code-copy')!.addEventListener('click', () => {
      const shown = Math.max(
        tabs().findIndex(({ selected }) => selected),
        0,
      );
      const snippet = this.querySelectorAll('pre')[shown]!;
      const label = tabs()[shown]?.textContent?.trim() ?? 'the code';

      void navigator.clipboard.writeText(snippet.textContent!).then(() => {
        root.querySelector('[role="status"]')!.textContent = `Copied ${label}`;
      });
    });
  }
}

customElements.define('probe-card', ProbeCard);
