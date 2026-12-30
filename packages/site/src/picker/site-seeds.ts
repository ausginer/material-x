import { ControlledElement } from '@ydinjs/core/element.js';
import { useArrowKeyNote } from './hooks/useArrowKeyNote.ts';

/**
 * The picker's group of seeds (`repo:RD-285`), in the palette's popover and in
 * Home's recolor bar. `ThemeControls.astro` writes its content, a labelled
 * native radio for each seed, and `controls.styles.css` has its styles. It has
 * no shadow root, so a radio that a visitor chose or focused before the upgrade
 * stays as it is, and the radios' native `change` bubbles to the element. It
 * writes no attribute, because the snapshot refuses a page whose script does.
 */
export class SiteSeeds extends ControlledElement {
  readonly #forgetArrowKey: () => void;

  constructor() {
    super();
    this.#forgetArrowKey = useArrowKeyNote(this);
  }

  /** The id of the chosen seed. */
  get value(): string {
    return this.#chosen.value;
  }

  set value(seed: string) {
    this.querySelector<HTMLInputElement>(`input[value="${seed}"]`)!.checked =
      true;
  }

  /** The chosen seed's color in the page's project, as the picker's text names it. */
  get color(): string {
    return this.#chosen.dataset['color']!;
  }

  /** The seed that the color comes from, on the page of a package alone. */
  get source(): string | undefined {
    return this.#chosen.dataset['source'];
  }

  get #chosen(): HTMLInputElement {
    return this.querySelector('input:checked')!;
  }

  /**
   * Focuses the chosen seed. The focus ring is then the engine's own: an arrow
   * key from before, such as in the popover's last opening, gives it none.
   */
  override focus(options?: FocusOptions): void {
    this.#forgetArrowKey();
    this.#chosen.focus(options);
  }
}

customElements.define('site-seeds', SiteSeeds);

declare global {
  interface HTMLElementTagNameMap {
    'site-seeds': SiteSeeds;
  }
}
