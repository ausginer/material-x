import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import { use, type ControlledElement } from '@ydinjs/core/element.js';

/** What a tooltip element's public members call. */
export type TooltipControl = Readonly<{
  isOpen: () => boolean;
  show: () => void;
  close: () => void;
}>;

/** The time a mouse or a pen stays over the anchor before the tooltip shows. */
const HOVER_DELAY = 250;
/** The time a touch is held on the anchor before the tooltip shows. */
const LONG_PRESS = 500;
/** The time after the input has left before a transient tooltip hides. */
const HIDE_DELAY = 1500;

/**
 * Attaches a tooltip's behaviour to the elements of its shadow tree that the
 * component finds and passes: the default slot, whose first element is the
 * anchor, the popover, and the slots whose elements describe the anchor, in
 * order.
 *
 * A transient tooltip shows 250 ms after a mouse or a pen enters the anchor,
 * at once when the anchor takes focus and matches `:focus-visible`, and 500 ms
 * into a touch held on the anchor. It hides 1500 ms after the pointer has left
 * the anchor and the tooltip, focus has left them, and the touch has ended.
 * Escape, a press outside and another transient tooltip that opens close it,
 * because its popover is a `hint` popover.
 *
 * A persistent tooltip, which `isPersistent` tells when it opens, is an `auto`
 * popover, and a click on the anchor shows and closes it.
 *
 * The anchor's `ariaDescribedByElements` is the text slots' elements, unless
 * the anchor has a description of the page's: an `aria-describedby` attribute,
 * which setting `ariaDescribedByElements` also writes, with a list other than
 * the one that the tooltip gave it.
 *
 * The listeners are on the host, which the anchor's and the popover's events
 * reach, and on the popover.
 */
export function useTooltipBehavior(
  host: ControlledElement,
  anchorSlot: HTMLSlotElement,
  popover: HTMLElement,
  textSlots: readonly HTMLSlotElement[],
  isPersistent: () => boolean = () => false,
): TooltipControl {
  let anchor: HTMLElement | undefined;
  // The list that the tooltip gave its anchor.
  let description: readonly Element[] = [];
  let showTimer: ReturnType<typeof setTimeout> | undefined;
  let hideTimer: ReturnType<typeof setTimeout> | undefined;
  // The input that keeps an open transient tooltip open.
  let hovering = false;
  let focused = false;
  let touching = false;
  // Whether the tooltip was persistent when it last opened.
  let persistent = false;

  const isOpen = () => popover.matches(':popover-open');

  // A change of `persistent` takes effect at the next opening.
  const isTransient = () => !(isOpen() ? persistent : isPersistent());

  const isInAnchor = (target: EventTarget | null) =>
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    !!anchor?.contains(target as Node | null);

  const show = () => {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);

    if (!anchor || isOpen()) {
      return;
    }

    persistent = isPersistent();

    // The template's `hint` stands for a transient tooltip, so an engine
    // without `hint` popovers reads it as `manual`.
    if (persistent) {
      popover.popover = 'auto';
    } else if (popover.popover === 'auto') {
      popover.popover = 'hint';
    }

    popover.showPopover({ source: anchor });
  };

  const close = () => {
    if (isOpen()) {
      popover.hidePopover();
    }
  };

  // Starts the hiding once no input keeps an open transient tooltip open, and
  // stops it while one does.
  const update = () => {
    clearTimeout(hideTimer);

    if (!(hovering || focused || touching) && isOpen() && !persistent) {
      hideTimer = setTimeout(close, HIDE_DELAY);
    }
  };

  const isGiven = (element: Element) => {
    const list = element.ariaDescribedByElements;

    return (
      description.length > 0 &&
      list?.length === description.length &&
      list.every((item, index) => item === description[index])
    );
  };

  // The anchor is the default slot's first element. The text that describes
  // it is read again at each change of a slot.
  const describe = () => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const next = anchorSlot.assignedElements()[0] as HTMLElement | undefined;

    if (anchor && anchor !== next && isGiven(anchor)) {
      anchor.ariaDescribedByElements = null;
    }

    if (next && (!next.hasAttribute('aria-describedby') || isGiven(next))) {
      description = textSlots.flatMap((slot) => slot.assignedElements());
      next.ariaDescribedByElements = description.length ? description : null;
    }

    anchor = next;
  };

  const endTouch = ({ pointerType }: PointerEvent) => {
    if (pointerType === 'touch' && touching) {
      touching = false;
      clearTimeout(showTimer);
      update();
    }
  };

  for (const slot of [anchorSlot, ...textSlots]) {
    slot.addEventListener('slotchange', describe);
  }

  use(host, {
    disconnected() {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      hovering = false;
      focused = false;
      touching = false;
    },
  });

  useEvents(host, {
    pointerover: ({ pointerType }) => {
      if (pointerType === 'touch' || hovering || !isTransient()) {
        return;
      }

      hovering = true;
      update();

      if (!isOpen()) {
        showTimer = setTimeout(show, HOVER_DELAY);
      }
    },
    // A pointer that moves to an element of the anchor or the tooltip, which
    // are the host's children or, retargeted, the host, still hovers.
    pointerout: ({ relatedTarget }) => {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      if (hovering && !host.contains(relatedTarget as Node | null)) {
        hovering = false;
        clearTimeout(showTimer);
        update();
      }
    },
    // The anchor's focus shows the tooltip when the focused element, which
    // can be in the anchor's shadow tree, matches `:focus-visible`. Focus in
    // the tooltip keeps it open.
    focusin: (event) => {
      if (!isTransient()) {
        return;
      }

      focused =
        !isInAnchor(event.target) ||
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        (event.composedPath()[0] as Element).matches(':focus-visible');
      update();

      if (focused) {
        show();
      }
    },
    focusout: ({ relatedTarget }) => {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      if (!host.contains(relatedTarget as Node | null)) {
        focused = false;
        update();
      }
    },
    pointerdown: ({ pointerType, target }) => {
      if (pointerType === 'touch' && isTransient() && isInAnchor(target)) {
        touching = true;
        update();
        showTimer = setTimeout(show, LONG_PRESS);
      }
    },
    pointerup: endTouch,
    pointercancel: endTouch,
    click: ({ target }) => {
      if (!isTransient() && isInAnchor(target)) {
        if (isOpen()) {
          close();
        } else {
          show();
        }
      }
    },
  });

  useEvents(
    host,
    {
      // The popover's `toggle` doesn't reach the host. A tooltip removed from
      // the document while open closes with no `close`.
      toggle: ({ newState }) => {
        if (newState === 'closed' && host.isConnected) {
          host.dispatchEvent(new Event('close'));
        }
      },
    },
    popover,
  );

  return { isOpen, show, close };
}
