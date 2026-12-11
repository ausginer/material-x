import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import {
  useFocusForwarding,
  type FocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { useConnectionAnnouncement } from '../core/utils/useConnectionAnnouncement.ts';
import { useCore } from '../core/utils/useCore.ts';
import mainStyles from './styles/main.css.ts' with { type: 'css' };

@trait
export class ChipLike extends AnyElement {
  @attribute(Bool) accessor elevated!: boolean;
}

export type ChipLikeProps = Props<typeof ChipLike>;

/** What a chip set reaches of its chip. */
export type ChipActions = Readonly<{
  /**
   * Takes the chip's actions in or out of the tab order, inside its own
   * shadow tree, as the set's tab stop or not.
   */
  setTabStop: (isTabStop: boolean) => void;
  /** Focuses the chip's last action: an input chip's remove button. */
  focusLast: () => void;
  /** Puts the chip's actions back in the tab order, when it leaves a set. */
  leave: () => void;
}> & {
  /**
   * The release of the set that holds the chip, as `useChildren`'s `Held`
   * keeps it. It isn't imported, because this module's declaration is
   * published and would then import `useChildren`'s module.
   */
  release?: (() => void) | undefined;
};

/**
 * The receiver of each chip, which a chip set finds its chips by. It maps an
 * element to its own receiver.
 *
 * @internal
 */
export const chipActions: WeakMap<Element, ChipActions> = new WeakMap<
  Element,
  ChipActions
>();

export type ChipCoreTraits = readonly [
  typeof ChipLike,
  typeof Disableable,
  typeof FocusForwarding,
];

export type ChipCore = InstanceType<
  Composed<typeof ControlledElement, ChipCoreTraits>
>;

export type ChipCoreProps = ChipLikeProps & DisableableProps;

/**
 * Registers a chip as a set's possible chip: its receiver in `chipActions`,
 * and the announcement of its connections that the set reads its slot by.
 */
export function useChipActions(
  host: ControlledElement,
  actions: Omit<ChipActions, 'release'>,
): void {
  chipActions.set(host, { ...actions });
  useConnectionAnnouncement(host);
}

/**
 * Gives an assist, filter or suggestion chip its shadow root, with the
 * template, the chips' shared sheets around the chip's own and a root that
 * delegates focus.
 *
 * @returns The host's shadow root.
 */
export function useChipCore(
  host: ChipCore,
  template: HTMLTemplateElement,
  styles: ReadonlyArray<CSSStyleSheet | string>,
): ShadowRoot {
  return useCore(
    host,
    [template],
    {},
    [mainStyles, elevationStyles, pressTargetStyles, ...styles],
    { delegatesFocus: true },
  );
}

/**
 * Attaches an assist, filter or suggestion chip's behavior to its button and
 * its `.ripple` element, which the component finds in its root: the host's
 * ARIA, focus, ripple, `disabled` and `elevated`, the `icon` slot's presence,
 * and the receiver that a chip set gives its tab stop through.
 */
export function useChipBehavior(
  host: ChipCore,
  target: HTMLButtonElement,
  ripple: HTMLElement,
): void {
  useARIA(host, target);
  useFocusForwarding(host, target);
  useRipple(host, ripple, target);
  useHasSlottedPolyfill(host, [target.querySelector('slot[name="icon"]')!]);

  const innards = internals(host);

  useAttributes(host, {
    disabled: via(Bool, (_, disabled) => {
      toggleState(innards, 'disabled', disabled);
      target.disabled = disabled;
    }),
    elevated: via(Bool, (_, elevated) => {
      toggleState(innards, 'elevated', elevated);
    }),
  });

  const setTabStop = (isTabStop: boolean) => {
    setAttribute(target, 'tabindex', isTabStop ? null : '-1');
  };

  useChipActions(host, {
    setTabStop,
    focusLast() {
      target.focus();
    },
    leave() {
      setTabStop(true);
    },
  });
}
