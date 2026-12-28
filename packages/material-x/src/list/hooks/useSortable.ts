import {
  parseMs,
  useCSSProps,
  type CSSPropDescription,
} from '@ydinjs/core/controllers/useCSSProps.js';
import {
  type ControlledElement,
  internals,
  use,
} from '@ydinjs/core/element.js';
import { AttributeClaimer } from '@ydinjs/core/utils/AttributeClaimer.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { landing } from '@ydinjs/drag/sortable/landing.js';
import { layoutAnimation } from '@ydinjs/drag/sortable/layout-animation.js';
import { y } from '@ydinjs/drag/sortable/y.js';
import {
  ReorderResolution,
  sortable,
  type ReorderRequest,
  type SortableConfig,
  type SortableController,
} from '@ydinjs/drag/sortable.js';
import { useAriaNotifyPolyfill } from '../../core/polyfills/aria-notify/aria-notify.ts';
import { identity } from '../../core/utils/fns.ts';
import { useChildren } from '../../core/utils/useChildren.ts';
import { ReorderEvent } from '../ReorderEvent.ts';
import { listItemContext, type SortableItem } from '../utils.ts';

const DESCRIPTION = 'Use the arrow keys to move';

/**
 * The handle: the first element with `data-handle` that reaches one of `slots`,
 * also through a forwarded slot. It can be any element, such as an `<svg>`, and
 * has the type that drag gives a handle. Only the item reads it, in its own slots, and
 * drag's `handle(item)` asks the item for the one that it found.
 */
function handleOf(slots: readonly HTMLSlotElement[]): HTMLElement | null {
  return (
    slots
      .flatMap((slot) => slot.assignedElements({ flatten: true }))
      .find((element): element is HTMLElement =>
        element.hasAttribute('data-handle'),
      ) ?? null
  );
}

/**
 * Whether the item is disabled. Drag's `handle(item)` and the item's semantics
 * use this one rule. A static item has no such state, whatever its attributes.
 */
function isDisabled(item: HTMLElement): boolean {
  return item.matches(':state(disabled)');
}

/**
 * The sortable semantics of one item, on the item's own elements:
 * its handle's, or else its control's description, and a static item's tab
 * stop. A static item's control is its host, whose box takes focus and is its
 * `listitem`. An interactive item writes nothing on its host.
 *
 * A disabled item isn't reorderable: its handle is an `aria-disabled` button
 * that is no tab stop, and neither it nor a control is described. The handle
 * keeps a tab index, so that one that has focus doesn't lose it.
 *
 * A link item's anchor has `draggable="false"`. The browser's own drag of a
 * link would cancel the pointer's press, by the surface and by a handle, so the
 * item wouldn't lift.
 *
 * The handle and a static item's host are the consumer's elements, and an
 * interactive item's control receives the host's `aria-*`. So a value is the
 * item's from its write until anyone else writes or removes that attribute,
 * and the item removes only the values that are still its own.
 */
function sortItem(
  host: HTMLElement,
  control: HTMLElement,
  lead: HTMLSlotElement,
  trail: HTMLSlotElement,
  actions: HTMLSlotElement,
): SortableItem {
  // An interactive item's `lead` and `trail` are inside its native element,
  // where a handle would be a control inside a control (`repo:RD-146`).
  const handleSlots = control === host ? [lead, trail, actions] : [actions];
  const controlClaims = new AttributeClaimer(control);
  let handle: HTMLElement | null = null;
  let handleClaims: AttributeClaimer | null = null;
  // Whether the handle's inline `touch-action` is the item's. No observer
  // sees an inline style, so only a different value tells a consumer's
  // `touch-action` from the item's.
  let ownsTouchAction = false;

  const releaseTouchAction = (): void => {
    if (ownsTouchAction) {
      ownsTouchAction = false;

      if (handle!.style.touchAction === 'none') {
        handle!.style.removeProperty('touch-action');
      }
    }
  };

  const update = (): void => {
    const next = handleOf(handleSlots);
    const disabled = isDisabled(host);
    const description = disabled ? null : DESCRIPTION;

    if (next !== handle) {
      handleClaims?.release();
      releaseTouchAction();
      handle = next;
      handleClaims = handle && new AttributeClaimer(handle);
    }

    if (handle) {
      handleClaims!.set({
        tabindex: disabled ? '-1' : '0',
        role: 'button',
        // `aria-labelledby` names the handle instead, so the item's own
        // label goes.
        'aria-label': handle.hasAttribute('aria-labelledby') ? null : 'Reorder',
        'aria-description': description,
        'aria-disabled': disabled ? 'true' : null,
      });

      if (disabled) {
        releaseTouchAction();
      } else if (!handle.style.touchAction) {
        handle.style.touchAction = 'none';
        ownsTouchAction = true;
      }

      controlClaims.set({ tabindex: null, 'aria-description': null });
    } else {
      controlClaims.set(
        control === host
          ? { tabindex: '0', 'aria-description': description }
          : { 'aria-description': description },
      );
    }
  };

  // The anchor is in the item's shadow tree, so no one else writes it.
  const link = control instanceof HTMLAnchorElement;

  if (link) {
    control.draggable = false;
  }

  update();

  return {
    update,
    release: () => {
      handleClaims?.release();
      releaseTouchAction();
      controlClaims.release();

      if (link) {
        control.removeAttribute('draggable');
      }

      handle = null;
    },
    handle: () => handle,
  };
}

/**
 * How long an accepted move waits for the list's slot to show it before the
 * item lands where the DOM has it.
 */
const COMMIT_TIMEOUT = 500;

/**
 * The list's state from a command's start until the next operation's. Nothing
 * clears it, because it matters only to the placeholder and the lifted item,
 * which an operation has.
 */
const COMMAND_STATE = 'command';

/** The landing's timing. */
const DRAG_CSS_PROPS = {
  duration: ['--_drag-duration', parseMs],
  easing: ['--_drag-easing', identity<string>],
} as const satisfies Readonly<Record<string, CSSPropDescription<unknown>>>;

/** The layout animation's timing. */
const LAYOUT_CSS_PROPS = {
  duration: ['--_layout-animation-duration', parseMs],
  easing: ['--_layout-animation-easing', identity<string>],
} as const satisfies Readonly<Record<string, CSSPropDescription<unknown>>>;

/** One proposed move, from its `reorder` event until the drag ends. */
type Proposal = Readonly<{
  /**
   * Whether the item at `index` of `current` has the order of `slot` among the
   * other items of the proposal that are still in the list. Items that came or
   * left since the proposal shift its index without moving it.
   */
  isAtSlot(
    current: readonly ControlledElement[],
    index: number,
    slot: number,
  ): boolean;
  /**
   * Accepts the move when the list's children show it, when
   * {@link COMMIT_TIMEOUT} passes, or when `signal` aborts.
   */
  wait(signal: AbortSignal): Promise<ReorderResolution>;
  /** Ends the wait if the list's children show the move. Inert outside it. */
  commit(): void;
}>;

/**
 * @param others - The items of the list in the proposal's order, without the
 *   moved one.
 * @param read - Reads the list's items.
 */
function createProposal(
  request: ReorderRequest,
  others: readonly ControlledElement[],
  read: () => readonly ControlledElement[],
): Proposal {
  let check: (() => void) | null = null;

  const isAtSlot = (
    current: readonly ControlledElement[],
    index: number,
    slot: number,
  ): boolean => {
    const before = new Set(others);
    const now = new Set(current);

    return (
      current.slice(0, index).filter((other) => before.has(other)).length ===
      others.slice(0, slot).filter((other) => now.has(other)).length
    );
  };

  return {
    isAtSlot,
    wait: (signal) =>
      new Promise((resolve) => {
        const done = (): void => {
          clearTimeout(timer);
          check = null;
          resolve(ReorderResolution.accept());
        };
        const timer = setTimeout(done, COMMIT_TIMEOUT);

        check = () => {
          const current = read();
          const index = current.indexOf(request.item as ControlledElement);

          if (index >= 0 && isAtSlot(current, index, request.to)) {
            done();
          }
        };
        signal.addEventListener('abort', done, { once: true });
        check();
      }),
    commit: () => {
      check?.();
    },
  };
}

/**
 * Makes the items of `host`'s `slot` sortable with `@ydinjs/drag`: the
 * controller of each connection, the semantics of each item that it finds in
 * the slot, and the `reorder` event of each proposed move. The list announces
 * each move in `region`, its live region.
 */
export function useSortable(
  host: ControlledElement,
  slot: HTMLSlotElement,
  region: HTMLElement,
): void {
  const notify = useAriaNotifyPolyfill(host, region);
  // The items now, which a move's end and its proposal read before the slot
  // change that shows it.
  const read = (): readonly ControlledElement[] =>
    slot
      .assignedElements({ flatten: true })
      .filter((element): element is ControlledElement =>
        listItemContext.has(element),
      );

  let items: readonly ControlledElement[] = [];
  let dragged: ControlledElement | null = null;
  let proposal: Proposal | null = null;
  let controller: SortableController | null = null;

  const config: SortableConfig = {
    items: () => items,
    axis: y(),
    // The item finds its own handle: the list reads no element inside it.
    handle: (item) =>
      isDisabled(item)
        ? null
        : (listItemContext.get(item)?.actions.handle() ?? item),
    displacement: layoutAnimation({
      timing: useCSSProps(host, LAYOUT_CSS_PROPS),
    }),
    landing: {
      ...landing(),
      timing: useCSSProps(host, DRAG_CSS_PROPS),
    },
    onStart: (item, kind) => {
      toggleState(internals(host), COMMAND_STATE, kind === 'command');
      dragged = item as ControlledElement;
      // WebKit starts no transition when the lift's top-layer entry and the
      // state change share one style update, so the item's style is computed
      // once in the top layer before the state raises it.
      getComputedStyle(dragged).getPropertyValue('--_level');
      children.giveTo(dragged, { dragged: true });
    },
    onEnd: (result) => {
      // The move that ended, which the announcement reads once the list holds
      // neither.
      const item = dragged!;
      const ended = proposal;
      children.giveTo(item, { dragged: false });
      dragged = null;
      proposal = null;

      if (result.type === 'accepted') {
        // An accepted move can end with the item unmoved, at another slot,
        // or out of the list, so its position is read here.
        const current = read();
        const index = current.indexOf(item);

        if (
          index >= 0 &&
          !ended!.isAtSlot(current, index, result.request.from)
        ) {
          notify(`Item ${index + 1} of ${current.length}.`);
        }
      }
    },
    onReorder: (request, { signal }) => {
      const next = createProposal(
        request,
        items.filter((other) => other !== request.item),
        read,
      );
      proposal = next;

      if (!host.dispatchEvent(new ReorderEvent(request))) {
        return ReorderResolution.reject();
      }

      return next.wait(signal);
    },
  };

  const children = useChildren(host, slot, listItemContext, {
    update(current) {
      if (
        current.length !== items.length ||
        current.some((item, index) => item !== items[index])
      ) {
        // Drag holds the items until the drop, and a join by announcement
        // appends to the parent's array in place, so the list keeps a copy.
        items = [...current];
        controller?.invalidate();
      }

      // The dragged item can leave the list and return while the drag waits.
      if (dragged) {
        children.giveTo(dragged, { dragged: true });
      }

      proposal?.commit();
    },
  });

  // Each item applies the semantics to its own elements, with `sortItem`.
  children.give({ writer: sortItem });

  // A controller per connection. Destroying it ends a drag without a
  // landing, which a cancel would attempt on a placeholder that left the
  // document with the list. Destruction calls no `onEnd`, so the proposal is
  // cleared here, and its wait ends when the destruction aborts its signal.
  use(host, {
    connected: () => {
      controller = sortable(host, config);
    },
    disconnected: () => {
      void controller!.requestDestroy();
      controller = null;
      proposal = null;

      if (dragged) {
        children.giveTo(dragged, { dragged: false });
        dragged = null;
      }
    },
  });
}
