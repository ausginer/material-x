import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import chipTemplate from './chip.tpl.html' with { type: 'html' };
import {
  type ChipCoreProps,
  type ChipCoreTraits,
  useChipBehavior,
  useChipCore,
} from './ChipCore.ts';
import assistStyles from './styles/assist/main.css.ts' with { type: 'css' };

export type AssistChipProperties = ChipCoreProps;
export type AssistChipEvents = EmptyObject;
export type AssistChipCSSProperties = EmptyObject;

const AssistChipConstructor: Composed<
  ControlledElementConstructor,
  ChipCoreTraits
> = compose(ControlledElement);

/**
 * @tag mx-assist-chip
 *
 * @summary Assist chips represent smart or automated actions that can span multiple apps.
 *
 * @attr {boolean} disabled - Disables the chip.
 * @attr {boolean} elevated - Draws the chip elevated, for a chip on an image
 *   or a dynamic background. Omit it to draw the chip flat, with an outline.
 *
 * @slot - The label.
 * @slot icon - A leading icon.
 *
 * @csspart impl - The native button: the chip's box and its focus target.
 *
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
 * element itself never does.
 *
 * @event click - Fired when the chip is activated.
 */
export default class AssistChip extends AssistChipConstructor {
  static override readonly observedAttributes: readonly string[] = ['hidden'];

  constructor() {
    super();
    const root = useChipCore(this, chipTemplate, [assistStyles]);
    useChipBehavior(
      this,
      root,
      root.querySelector<HTMLButtonElement>('.host')!,
      root.querySelector<HTMLElement>('.ripple')!,
      root.querySelector<HTMLSlotElement>('.icon')!,
    );
  }
}

customElements.define('mx-assist-chip', AssistChip);

declare global {
  interface HTMLElementTagNameMap {
    'mx-assist-chip': AssistChip;
  }
}
