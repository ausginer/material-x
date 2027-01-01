import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { setOwnARIA, useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import {
  compose,
  trait,
  type Composed,
} from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useCloseOnRemoval } from '../core/utils/useCloseOnRemoval.ts';
import { useCore } from '../core/utils/useCore.ts';
import { usePressBesideText } from '../core/utils/usePressBesideText.ts';
import { useDockedPlace } from './hooks/useDockedPlace.ts';
import { useResultsKeyboard } from './hooks/useResultsKeyboard.ts';
import template from './search-view.tpl.html' with { type: 'html' };
import styles from './styles/view/main.css.ts' with { type: 'css' };

export type SearchViewLayout = 'full-screen' | 'docked';

@trait
export class SearchViewLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<SearchViewLayout>)
  accessor layout!: SearchViewLayout | null;
  @attribute(Str) accessor placeholder!: string | null;
}

export type SearchViewProperties = Props<typeof SearchViewLike> &
  Readonly<{ value?: string }>;
export type SearchViewEvents = Readonly<{
  close: Event;
  input: InputEvent;
}>;
export type SearchViewCSSProperties = EmptyObject;

const SearchViewConstructor: Composed<
  ControlledElementConstructor,
  [typeof SearchViewLike, typeof FocusForwarding]
> = compose(ControlledElement);

/**
 * The page opens the view with `showModal()`, from a `mx-search-bar`'s `click`
 * or any other entry point. Opening focuses the field and makes the page
 * outside the view inert. Escape and `close()` close the view, and so does a
 * click on the scrim of a docked view (in Safari, from 27.3). Closing returns
 * focus to the element that had it when the view opened, and fires `close`.
 *
 * A view that the page moves or removes while it is open, alone or with an
 * element around it, closes and fires `close`. Focus may then not return to
 * the element that had it, so a page that needs it back calls `close()` first.
 * A view that `moveBefore()` moves stays open where the browser keeps it
 * modal, as Chrome does.
 *
 * The view holds no index and no ranking. The page puts its results, such as
 * `mx-list` elements, in the default slot, and announces a change of results
 * with a `role="status"` element among them. Enter in the field reaches the
 * page as `keydown`.
 *
 * The interactive items of the slotted lists, `mx-list-button-item` and
 * `mx-list-link-item`, are one group with one tab stop. ArrowDown in the field
 * focuses the first one that can take focus. ArrowDown and ArrowUp move between
 * them across the lists, ArrowUp on the first returns to the field, and
 * ArrowDown on the last moves nothing.
 *
 * Give a long text among the results in which nothing takes focus
 * `tabindex="0"`: the keyboard then reaches it and scrolls it in every
 * browser.
 *
 * A docked view sits on an anchor that the page names: `anchor-name` on the
 * bar's part `impl`, and the same name as `position-anchor` on the view's part
 * `impl`. A docked view without an anchor isn't supported. The view covers the
 * anchor's top, centered on it, and moves to stay whole in the window where the
 * anchor is at an edge or scrolled away. It takes that place when it opens,
 * when `layout` docks it and when the window's size changes, and stays there
 * while the page scrolls under it.
 *
 * @tag mx-search-view
 *
 * @summary Search views are focused search: a modal dialog with a search field,
 * the page's header actions and the page's results.
 *
 * @attr {"full-screen"|"docked"} layout - `full-screen` fills the window,
 * and `docked` docks the view on the page's anchor, under a scrim. Without
 * the attribute, `full-screen`. The page chooses it by its window size
 * class.
 * @attr {string} placeholder - The hinted search text, which names the field
 * and the view, unless the view has `aria-label` or `aria-labelledby`. The
 * view's `aria-describedby` describes the field.
 *
 * @slot - The results.
 * @slot lead - The header's leading content, such as a search icon or a back
 * button.
 * @slot trail - The header's trailing content, such as a clear button.
 *
 * @csspart impl - The native dialog element.
 * @csspart field - The search field.
 *
 * @cssstate focus-visible - The search field matches `:focus-visible`, which the
 * element itself never does.
 *
 * @event close - Fired each time the view closes.
 * @event input - Fired as the user types in the field.
 */
export default class SearchView extends SearchViewConstructor {
  readonly #dialog: HTMLDialogElement;
  readonly #field: HTMLInputElement;
  readonly #place: () => void;
  readonly #resolveReferences: () => void;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles], {
      delegatesFocus: true,
    });

    this.#dialog = root.querySelector<HTMLDialogElement>('.host')!;
    this.#field = root.querySelector<HTMLInputElement>('.field')!;

    // The host's `aria-label` and `aria-labelledby` name both the field and
    // the dialog. Without them, `placeholder` does.
    useARIA(this, this.#field, withoutReferences);
    useARIA(this, this.#dialog, (name, value) =>
      name === 'aria-label' ? value : null,
    );
    this.#resolveReferences = useARIAReferences(
      this,
      [this.#field, this.#dialog],
      [this.#field],
    );
    useFocusForwarding(this, this.#field);
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));

    usePressBesideText(
      this,
      this.#field,
      root.querySelectorAll('.lead, .trail'),
      root.querySelector<HTMLElement>('.header')!,
    );

    this.#place = useDockedPlace(
      this,
      this.#dialog,
      root.querySelector<HTMLElement>('.anchor')!,
    );

    useAttributes(this, {
      layout: (_, value) => {
        this.#dialog.setAttribute(
          'closedby',
          value === 'docked' ? 'any' : 'closerequest',
        );
        this.#place();
      },
      placeholder: (_, value) => {
        this.#field.placeholder = value ?? '';
        setOwnARIA(this.#field, 'aria-label', value);
        setOwnARIA(this.#dialog, 'aria-label', value);
      },
    });

    useResultsKeyboard(
      this,
      this.#field,
      root.querySelector<HTMLElement>('.results')!,
      root.querySelector<HTMLSlotElement>('.results > slot')!,
    );

    // The sheet draws a closing dialog in the box that it had open, because the
    // rules that gave it that box match an open dialog alone.
    this.#dialog.addEventListener('beforetoggle', ({ newState }) => {
      if (newState === 'closed') {
        const { top, left, width, height } = getComputedStyle(this.#dialog);
        this.#dialog.style.setProperty(
          '--_closing-inset',
          `${top} auto auto ${left}`,
        );
        this.#dialog.style.setProperty('--_closing-width', width);
        this.#dialog.style.setProperty('--_closing-height', height);
      }
    });

    useCloseOnRemoval(this, this.#dialog);

    // A dialog's `close` isn't composed, so the host fires its own. A `close`
    // that bubbles from a slotted element reaches the dialog too.
    this.#dialog.addEventListener('close', ({ target }) => {
      if (target === this.#dialog) {
        this.dispatchEvent(new Event('close'));
      }
    });
  }

  /** The field's text. */
  get value(): string {
    return this.#field.value;
  }

  set value(value: string) {
    this.#field.value = value;
  }

  /** Opens the view as a modal dialog, and focuses the field. */
  showModal(): void {
    // The page may have added a referenced element since the last change.
    this.#resolveReferences();
    // Read before `showModal()`, which opens the dialog.
    const wasOpen = this.#dialog.open;
    this.#dialog.showModal();

    // A closed dialog has no box to read the place from. The sheet's bounds
    // apply while `showModal()` focuses the field, because Chromium and WebKit
    // scroll the page to a field outside the window. An open view stays where
    // it is.
    if (!wasOpen) {
      this.#place();
    }
  }

  /** Closes the view. */
  close(): void {
    this.#dialog.close();
  }
}

customElements.define('mx-search-view', SearchView);

declare global {
  interface HTMLElementTagNameMap {
    'mx-search-view': SearchView;
  }
}
