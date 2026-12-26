import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { useCore } from '../core/utils/useCore.ts';
import type { BadgeLike, BadgeLikeProps } from './badge-like.ts';
import template from './badge.tpl.html' with { type: 'html' };
import styles from './styles/main.css.ts' with { type: 'css' };

export type BadgeProperties = Readonly<BadgeLikeProps>;
export type BadgeEvents = EmptyObject;
export type BadgeCSSProperties = Readonly<{
  '--md-badge-color'?: string;
  '--md-badge-label-text-color'?: string;
}>;

const BadgeConstructor: Composed<
  ControlledElementConstructor,
  [typeof BadgeLike]
> = compose(ControlledElement);

const TEXT_OBSERVER_OPTIONS: MutationObserverInit = {
  childList: true,
  characterData: true,
  subtree: true,
};

/**
 * With no text, or only white space, the badge is the small badge, a dot. With
 * text it is the large badge, which grows with its text. Material limits the
 * text to four characters, including a `+`, such as `999+`, and the badge
 * truncates nothing.
 *
 * The badge has no position of its own. A component whose slot takes it, such
 * as a navigation item, places it.
 *
 * The badge has no role. Its text is read in its container's accessible name,
 * after the destination. With `label`, it announces the label in place of its
 * text. A small badge announces nothing without `label`: Material's
 * announcement for it is "New notification", in the page's language.
 *
 * The default colours keep a 3:1 contrast with their surroundings, as Material
 * asks of a badge. A page that changes them keeps that contrast.
 *
 * @tag mx-badge
 *
 * @summary Badges show a count or a status on a navigation item or an icon.
 *
 * @attr {string} label - What the badge announces in place of its text.
 *
 * @slot - The badge's text, at most four characters.
 *
 * @cssstate large - The badge has text.
 *
 * @cssprop --md-badge-color - Overrides the badge's color.
 * @cssprop --md-badge-label-text-color - Overrides the color of the large badge's text.
 */
export default class Badge extends BadgeConstructor {
  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles]);

    const innards = internals(this);
    const slot = root.querySelector('slot')!;
    const label = root.querySelector<HTMLElement>('.label')!;

    // A framework changes a text node's data rather than replacing the node,
    // which dispatches no `slotchange`.
    const updateVariant = () => {
      toggleState(innards, 'large', this.textContent.trim() !== '');
    };
    // oxlint-disable-next-line ydin/no-mutation-observer -- a text that changes in place dispatches no `slotchange`
    useMutationObserver(this, updateVariant, TEXT_OBSERVER_OPTIONS);
    // The observer runs only while the badge is connected, and an element that
    // upgrades after its markup already has its text.
    useConnected(this, updateVariant);

    useAttributes(this, {
      label: (_, newValue) => {
        label.textContent = newValue;
        slot.ariaHidden = newValue == null ? null : 'true';
      },
    });
  }
}

customElements.define('mx-badge', Badge);

declare global {
  interface HTMLElementTagNameMap {
    'mx-badge': Badge;
  }
}
