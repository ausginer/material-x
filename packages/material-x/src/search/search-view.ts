import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { setOwnARIA, useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useRovingTabindex } from '@ydinjs/core/controllers/useRovingTabindex.js';
import {
  ControlledElement,
  use,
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
import { revealItem } from '../core/utils/revealItem.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useCore } from '../core/utils/useCore.ts';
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

/** The results' interactive list items, in any slotted `mx-list`. */
function isResultItem(element: Element): element is HTMLElement {
  return (
    element.localName === 'mx-list-button-item' ||
    element.localName === 'mx-list-link-item'
  );
}

function canTakeFocus(item: HTMLElement): boolean {
  return !item.hasAttribute('disabled') && item.checkVisibility();
}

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
 * A docked view sits on an anchor that the page names: `anchor-name` on the
 * bar's part `impl`, and the same name as `position-anchor` on the view's part
 * `impl`. A docked view without an anchor isn't supported. The view covers the
 * anchor's top, centred on it, and moves to stay whole in the window where the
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

    const dialog = root.querySelector<HTMLDialogElement>('.host')!;
    const field = root.querySelector<HTMLInputElement>('.field')!;
    const anchor = root.querySelector<HTMLElement>('.anchor')!;

    this.#dialog = dialog;
    this.#field = field;

    // The host's `aria-label` and `aria-labelledby` name both the field and
    // the dialog. Without them, `placeholder` does.
    useARIA(this, field, withoutReferences);
    useARIA(this, dialog, (name, value) =>
      name === 'aria-label' ? value : null,
    );
    this.#resolveReferences = useARIAReferences(this, [field, dialog], [field]);
    useFocusForwarding(this, field);
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));

    // Takes the docked dialog's place from the page's anchor, as two lengths,
    // which the sheet bounds by the window. With `anchor()` itself, Chromium and
    // Firefox move the dialog with the page's scroll, past any bound (RD-113).
    //
    // The lengths are read from an element that has a box only during the read.
    // An anchored element keeps the scroll offset that its anchor had when its
    // box began, so in Chromium an open dialog gives the anchor's place from
    // before the page scrolled.
    //
    // The element is a popover, because the top layer places it in the window.
    // Otherwise a transform, a filter or containment that the page gives the
    // dialog makes the dialog its containing block, and a transform also moves
    // and scales its box.
    const readPlace = () => {
      // A closed view, a removed one and one under the host's `hidden` have no
      // box, and the dialog keeps the place it had.
      if (this.layout !== 'docked' || !dialog.checkVisibility()) {
        return;
      }

      // The browser refuses to show a popover, with an error, while another one
      // opens or closes. So the element is given a box whether it is shown or
      // not. A box in the dialog is at the same place, unless the page has an
      // effect on the dialog, and then the reads of the next frames correct it.
      anchor.style.display = 'block';
      try {
        anchor.showPopover();
      } catch {}
      const { top, left, width } = anchor.getBoundingClientRect();
      anchor.hidePopover();
      anchor.style.display = '';

      // The read is in the window's pixels, and a CSS `zoom` multiplies the
      // dialog's lengths. The sheet makes the element 100px wide, so its width
      // in the window gives the zoom.
      const zoom = width / 100;
      dialog.style.setProperty('--_anchor-top', `${top / zoom}px`);
      dialog.style.setProperty('--_anchor-center', `${left / zoom}px`);
    };

    // The page may move the anchor after the view's listener, in the same
    // change. The next frame's callbacks run after the page's listeners. The
    // frame after that also follows a `ResizeObserver` and a framework that
    // renders in a task of its own.
    const readPlaceInNextFrames = () => {
      requestAnimationFrame(() => {
        readPlace();
        requestAnimationFrame(readPlace);
      });
    };

    const place = () => {
      readPlace();
      readPlaceInNextFrames();
    };

    this.#place = place;

    let resizing = new AbortController();

    use(this, {
      connected: () => {
        // Nothing is painted between the event and the next frame's callbacks,
        // so the event itself needs no read.
        this.ownerDocument.defaultView?.addEventListener(
          'resize',
          readPlaceInNextFrames,
          { signal: resizing.signal },
        );
      },
      disconnected() {
        resizing.abort();
        resizing = new AbortController();
      },
    });

    useAttributes(this, {
      layout: (_, value) => {
        dialog.setAttribute(
          'closedby',
          value === 'docked' ? 'any' : 'closerequest',
        );
        place();
      },
      placeholder: (_, value) => {
        field.placeholder = value ?? '';
        setOwnARIA(field, 'aria-label', value);
        setOwnARIA(dialog, 'aria-label', value);
      },
    });

    const results = root.querySelector<HTMLSlotElement>('.results')!;

    // The results' items are one group across the slotted lists (`RD-113`
    // property 9, `RD-116`). ArrowUp on the first returns to the field, and
    // ArrowDown on the last moves nothing. The results are the scroll
    // container of the items that a key focuses.
    useRovingTabindex(this, {
      slot: '.results',
      isItem: isResultItem,
      nested: true,
      getAxis: () => 'vertical',
      stopAtEnds: true,
      onKeyFocus: (item) => revealItem(results, item),
      onEnd: (end, event) => {
        if (end === 'first') {
          event.preventDefault();
          field.focus();
        }
      },
    });

    // ArrowDown in the field doesn't come from an item, so the view moves
    // focus to the first item itself, which makes it the tab stop.
    field.addEventListener('keydown', (event) => {
      if (
        event.key !== 'ArrowDown' ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      const first = results
        .assignedElements()
        .flatMap((element) => [element, ...element.querySelectorAll('*')])
        .find(
          (element): element is HTMLElement =>
            isResultItem(element) && canTakeFocus(element),
        );

      if (first) {
        event.preventDefault();
        first.focus();
        revealItem(results, first);
      }
    });

    // A dialog's `close` isn't composed, so the host fires its own.
    dialog.addEventListener('close', () => {
      this.dispatchEvent(new Event('close'));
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
