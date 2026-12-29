import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { use, type ControlledElement } from '@ydinjs/core/element.js';
import { descriptionContext } from '../../core/utils/descriptionContext.ts';
import { useChildren } from '../../core/utils/useChildren.ts';
import { useUnreportedClose } from '../../core/utils/useUnreportedClose.ts';

/** What a tooltip element's public members call. */
export type TooltipControl = Readonly<{
  isOpen: () => boolean;
  show: () => void;
  close: () => void;
}>;

/**
 * The attribute of an anchor whose list is a tooltip's. The list leaves an
 * empty `aria-describedby` on the anchor. A copy of the anchor has both
 * attributes and not the list, so the tooltip around the copy knows that the
 * empty attribute isn't the page's.
 */
const MARK = 'data-mx-described';
/** The time a mouse or a pen stays over the anchor before the tooltip shows. */
const HOVER_DELAY = 250;
/** The time a touch is held on the anchor before the tooltip shows. */
const LONG_PRESS = 500;
/** The time after the input has left before a transient tooltip hides. */
const HIDE_DELAY = 1500;

/**
 * Whether an element of `anchor`'s list can be `element`: only one of the
 * anchor's own tree, or of a tree around it, whose shadow trees hold the anchor.
 */
function canDescribe(anchor: Element, element: Element): boolean {
  const tree = element.getRootNode();
  let root = anchor.getRootNode();

  while (root !== tree && root instanceof ShadowRoot) {
    root = root.host.getRootNode();
  }

  return root === tree;
}

/**
 * The elements that describe an anchor with the text that `slot` shows: the
 * elements that reach it. A text that is in no element has only its slot to
 * name it, so the forwarded slot that such a text is assigned to, or that shows
 * it as its fallback content, stands for all that it passes on
 * (`repo:RD-155` property 7). White space beside an element isn't such a text.
 * Without an element it is, because its characters can come later without a
 * `slotchange`.
 */
function getDescribing(slot: HTMLSlotElement): readonly Element[] {
  const assigned = slot.assignedNodes();
  const nodes = assigned.length ? assigned : [...slot.childNodes];
  const texts = nodes.filter((node) => node instanceof Text);
  const elements = nodes
    .filter((node) => node instanceof Element)
    .flatMap((element) =>
      element instanceof HTMLSlotElement &&
      element.getRootNode() instanceof ShadowRoot
        ? getDescribing(element)
        : [element],
    );

  return texts.length &&
    (!elements.length || texts.some(({ data }) => data.trim()))
    ? [slot]
    : elements;
}

/**
 * Attaches a tooltip's behaviour to the elements of its shadow tree that the
 * component finds and passes: the default slot, whose first element is the
 * anchor, the popover, the slots whose elements describe the anchor, in
 * order, and the slots of the actions. A slot's elements are the ones that
 * reach it, also through the slots that a page's own element forwards to it.
 *
 * A transient tooltip shows 250 ms after a mouse or a pen enters the anchor,
 * at once when the anchor takes a visible focus, or in a task after another
 * popover's opening or closing gave the anchor that focus, and 500 ms into a
 * touch held on the anchor. That touch's `touchend` is cancelled, so its
 * release neither clicks the anchor nor closes the tooltip. A press on the
 * anchor ends the hover, and the pointer shows the tooltip again only once it
 * has left and come back. While the anchor has the custom state `open`, which
 * it has while a surface of its own is open, none of these inputs shows the
 * tooltip, and `show()` does. It hides 1500 ms after the pointer has left the
 * anchor and the tooltip, focus has left them, and the touch has ended.
 * Escape, a press outside and another transient tooltip that opens close it,
 * because its popover is a `hint` popover.
 *
 * A persistent tooltip, which `isPersistent` tells when it opens, is an `auto`
 * popover, and a click on the anchor shows and closes it.
 *
 * Whenever the tooltip closes with focus in one of its slotted elements other
 * than the anchor, by Escape, `close()` or another transient tooltip that
 * opens, it focuses the anchor: the platform returns focus only from a
 * popover's own descendants, and only on a close request or `hidePopover()`.
 * A press outside has already moved focus when the platform closes the
 * tooltip. When it closes during a `keydown`, it also cancels that `keydown`,
 * so the key doesn't act at the anchor.
 *
 * The anchor's `ariaDescribedByElements` is the text slots' elements, or the
 * forwarded slot of a text that is in no element, that are in the anchor's tree
 * or in a tree around it, because the anchor can refer to no other
 * (`repo:RD-155` property 7). The tooltip sets none without such an
 * element, or when the anchor has a description of the page's: an
 * `aria-describedby` attribute, which setting `ariaDescribedByElements` also
 * writes, that the tooltip didn't set. The list that the tooltip set is its own until the page writes an
 * attribute with a value, or a write of the page's changes the elements in the
 * list or their order. A write that leaves the attribute empty and the list as
 * it was, such as an empty attribute in WebKit, doesn't make it the page's. The
 * tooltip compares the list only after a write, because the browser also leaves
 * out each element that isn't in the anchor's tree. An anchor that loses the
 * attribute, whether the list was the page's or the tooltip's, has the elements
 * again in a microtask.
 *
 * The anchor has the attribute `data-mx-described` exactly while the list is the
 * tooltip's. An anchor that comes with that attribute, an empty
 * `aria-describedby` and no element in its list is a copy of a described
 * anchor, and the tooltip describes it.
 *
 * An anchor with a description of its own, which `descriptionContext` holds,
 * takes the elements as a value instead, and the tooltip writes nothing on it.
 *
 * The listeners are on the host, which the anchor's and the popover's events
 * reach, and on the popover.
 */
export function useTooltipBehavior(
  host: ControlledElement,
  anchorSlot: HTMLSlotElement,
  popover: HTMLElement,
  textSlots: readonly HTMLSlotElement[],
  actionSlots: readonly HTMLSlotElement[] = [],
  isPersistent: () => boolean = () => false,
): TooltipControl {
  let anchor: HTMLElement | undefined;
  // The elements that describe the anchor with the text slots' text, in order.
  let text: readonly Element[] = [];
  // The anchor, unless it takes the text as a value: the element on which the
  // tooltip writes its list.
  let described: HTMLElement | undefined;
  // The list that the tooltip set on `described`, until a write of the page's
  // makes the description the page's.
  let written: readonly Element[] | undefined;
  let showTimer: ReturnType<typeof setTimeout> | undefined;
  let hideTimer: ReturnType<typeof setTimeout> | undefined;
  // The input that keeps an open transient tooltip open.
  let hovering = false;
  let focused = false;
  let touching = false;
  // Whether the touch on the anchor has been held for `LONG_PRESS`, so its
  // `touchend` is cancelled.
  let held = false;
  // Whether the tooltip was persistent when it last opened.
  let persistent = false;
  // Whether the tooltip was open at the pointer's press on the anchor, before
  // an `auto` popover's light dismiss closes it, and until the `click`.
  let openAtPress: boolean | undefined;
  // The last `keydown` in the tooltip.
  let lastKeydown: KeyboardEvent | undefined;

  const isOpen = () => popover.matches(':popover-open');

  // A change of `persistent` takes effect at the next opening.
  const isTransient = () => !(isOpen() ? persistent : isPersistent());

  // The path also has the anchor for an element that a page's own element
  // passes on into it, which isn't its descendant.
  const isInAnchor = (event: Event) =>
    !!anchor && event.composedPath().includes(anchor);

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

    popover.showPopover();
  };

  const hasOpenSurface = () => !!anchor?.matches(':state(open)');

  // The hover's timer and focus call it when the tooltip would show, so that a
  // surface that has opened since the input began counts.
  const showOnInput = () => {
    if (!hasOpenSurface()) {
      show();
    }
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

  // Ends the tooltip's ownership of the list when the page's write gave the
  // attribute a value, or changed the elements in the list or their order. The
  // tooltip leaves the attribute empty, and a value can name an element that
  // comes into the document later, which the list doesn't have yet.
  const readPageWrite = () => {
    // Read once, because the getter builds the list from the anchor's tree.
    const list = described?.ariaDescribedByElements;

    if (
      described?.getAttribute('aria-describedby') ||
      list?.length !== written?.length ||
      list?.some((element, index) => element !== written?.[index])
    ) {
      written = undefined;
      described?.removeAttribute(MARK);
    }
  };

  // A copy of an anchor that a tooltip describes has the mark and an empty
  // attribute, and neither is of the page's.
  const hasPageDescription = (element: HTMLElement) =>
    element.hasAttribute('aria-describedby') &&
    !(
      element.hasAttribute(MARK) &&
      !element.getAttribute('aria-describedby') &&
      !element.ariaDescribedByElements?.length
    );

  // The anchor is the default slot's first element. One that takes the text as
  // a value can be defined after the tooltip wrote the list on its host, and
  // the list is then removed.
  const describe = () => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    anchor = anchorSlot.assignedElements({ flatten: true })[0] as
      | HTMLElement
      | undefined;
    const list = text.filter(
      (element) => anchor && canDescribe(anchor, element),
    );
    const next = anchor && descriptionContext.has(anchor) ? undefined : anchor;

    // A write since the tooltip's own is the page's.
    if (anchorObserver.takeRecords().length) {
      readPageWrite();
    }

    if (described !== next) {
      anchorObserver.disconnect();

      if (described && written) {
        described.ariaDescribedByElements = null;
        described.removeAttribute(MARK);
      }

      written = undefined;
      described = next;

      if (described) {
        anchorObserver.observe(described, {
          attributeFilter: ['aria-describedby', MARK],
        });
      }
    }

    if (described) {
      if (written || !hasPageDescription(described)) {
        written = list.length ? list : undefined;
        described.ariaDescribedByElements = written ?? null;
      }

      described.toggleAttribute(MARK, !!written);
      anchorObserver.takeRecords();
    }

    for (const child of children.get()) {
      children.giveTo(child, { description: child === anchor ? list : [] });
    }
  };

  // The tooltip observes its anchor because nothing else reports that the page
  // has written or removed the anchor's description (`repo:RD-207` property 5,
  // `repo:RD-155` property 14). `describe` takes the records of the tooltip's
  // own writes, so each record that arrives here is of a write of the page's,
  // and a write of the tooltip's doesn't run `describe` again. The one other
  // writer is a tooltip that the anchor has just left: when this tooltip has
  // described the anchor first, that one takes the list for the page's and
  // removes the mark, and `describe` sets it again.
  // oxlint-disable-next-line ydin/no-mutation-observer -- nothing else reports the page's writes on the anchor
  const anchorObserver = new MutationObserver(() => {
    readPageWrite();
    describe();
  });

  const readText = () => {
    text = textSlots.flatMap(getDescribing);
  };

  // The insertion of a tooltip that was built earlier with a forwarded slot can
  // change the text without a `slotchange`. A text that hasn't been read has its
  // `slotchange` still to come, and the anchor may not be defined before it: the
  // tooltip would write on an anchor that takes the text as a value. The read
  // comes before the one below, which describes the anchor.
  useConnected(host, () => {
    if (text.length) {
      readText();
    }
  });

  // The read of the default slot runs `describe` at each change of the slot
  // and at each connection of the tooltip.
  const children = useChildren(host, anchorSlot, descriptionContext, {
    update: describe,
  });

  const endTouch = ({ pointerType }: PointerEvent) => {
    if (pointerType === 'touch' && touching) {
      touching = false;
      clearTimeout(showTimer);
      update();
    }
  };

  for (const slot of textSlots) {
    slot.addEventListener('slotchange', () => {
      readText();
      describe();
    });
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

  host.addEventListener('pointerover', ({ pointerType }) => {
    if (pointerType === 'touch' || hovering || !isTransient()) {
      return;
    }

    hovering = true;
    update();

    if (!isOpen()) {
      showTimer = setTimeout(showOnInput, HOVER_DELAY);
    }
  });
  // The host gets no `pointerleave` while the pointer moves between the
  // elements that it shows, whichever tree they are in.
  host.addEventListener('pointerleave', () => {
    if (hovering) {
      hovering = false;
      clearTimeout(showTimer);
      update();
    }
  });
  // The anchor's focus shows the tooltip when it is visible. A component that
  // takes focus through its shadow tree never matches `:focus-visible` and has
  // the custom state in its place. Focus in the tooltip keeps it open.
  host.addEventListener('focusin', (event) => {
    if (!isTransient()) {
      return;
    }

    focused =
      !isInAnchor(event) ||
      anchor!.matches(':is(:focus-visible, :state(focus-visible))');
    update();

    if (focused) {
      // The platform refuses to show a popover while another popover's opening
      // or closing moves focus here, and the tooltip then shows in a task.
      try {
        showOnInput();
      } catch {
        setTimeout(() => {
          if (focused) {
            showOnInput();
          }
        });
      }
    }
  });
  // Focus that moves inside the tooltip has its `focusin` right after, which
  // stops the hiding that this starts.
  host.addEventListener('focusout', () => {
    focused = false;
    update();
  });
  host.addEventListener('pointerdown', (event) => {
    if (!isInAnchor(event)) {
      return;
    }

    openAtPress = isOpen();
    held = false;
    // The press ends the hover. `hovering` stays, so no `pointerover` starts
    // the time again before the pointer has left.
    clearTimeout(showTimer);

    if (event.pointerType === 'touch' && isTransient()) {
      touching = true;
      update();
      showTimer = setTimeout(() => {
        // A touch on an open surface, such as on an option of a select's list,
        // keeps its click.
        held = !hasOpenSurface();

        if (held) {
          show();
        }
      }, LONG_PRESS);
    }
  });
  host.addEventListener('pointerup', endTouch);
  host.addEventListener('pointercancel', endTouch);
  // A long press doesn't click the anchor, and the click doesn't close the
  // tooltip that the long press showed as a press outside it. A shorter
  // touch's click reaches the anchor. The listener isn't passive, as no
  // `touchend` listener on an element is by default.
  host.addEventListener('touchend', (event) => {
    if (held) {
      held = false;
      event.preventDefault();
    }
  });
  // A click from the keyboard has no press, and reads the open state. A
  // tooltip that is out of the document can't be shown.
  host.addEventListener('click', (event) => {
    const wasOpen = openAtPress ?? isOpen();
    openAtPress = undefined;

    if (!isTransient() && isInAnchor(event)) {
      if (wasOpen) {
        close();
      } else if (host.isConnected) {
        show();
      }
    }
  });

  // The capture phase comes before the page's listeners on the slotted elements,
  // which can close the tooltip or stop the event.
  host.addEventListener(
    'keydown',
    (event) => {
      lastKeydown = event;
    },
    { capture: true },
  );

  // The popover's `beforetoggle` and `toggle` don't reach the host.
  popover.addEventListener('beforetoggle', ({ newState }) => {
    if (
      newState === 'closed' &&
      [...textSlots, ...actionSlots].some((slot) =>
        slot
          .assignedElements({ flatten: true })
          .some((element) => element.matches(':focus-within')),
      )
    ) {
      anchor?.focus();
      // The browser runs a key's default action at the element that has focus
      // once the `keydown` listeners have run, which is now the anchor: `Enter`
      // would click a button there (#1203). On a `keydown` whose listeners have
      // all run, this has no effect.
      lastKeydown?.preventDefault();
    }
  });
  const fireClose = () => {
    host.dispatchEvent(new Event('close'));
  };

  // The platform queues no `toggle` for a popover that is removed from the
  // document while open. It merges the `toggle` events of a popover that shows
  // again before the first has fired, in the same task or in a later one, into
  // one to `open`. Neither fires `close`.
  popover.addEventListener('toggle', ({ newState }) => {
    if (newState === 'closed') {
      fireClose();
    }
  });
  useUnreportedClose(host, popover, fireClose);

  return { isOpen, show, close };
}
