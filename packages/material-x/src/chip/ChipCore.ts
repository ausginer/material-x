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
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import {
  type ChildContext,
  useChildContext,
} from '../core/utils/useChildContext.ts';
import { useCore } from '../core/utils/useCore.ts';
import mainStyles from './styles/main.css.ts' with { type: 'css' };

@trait
export class ChipLike extends AnyElement {
  @attribute(Bool) accessor elevated!: boolean;
}

export type ChipLikeProps = Props<typeof ChipLike>;

/** What a chip set gives its chip. */
export type ChipValues = {
  /**
   * Whether the chip's actions are the set's tab stop, inside its own shadow
   * tree. Outside a set, they are in the tab order.
   */
  tabStop: boolean;
};

/** What a chip set asks of its chip. */
export type ChipActions = Readonly<{
  /** Focuses the chip's last action: an input chip's remove button. */
  focusLast: () => void;
  /**
   * Whether one of the chip's actions is its document's focused element, also
   * while another window has focus and no element matches `:focus`.
   */
  hasFocus: () => boolean;
}>;

/**
 * The chips, which a chip set finds its chips by.
 *
 * @internal
 */
export const chipContext: ChildContext<ChipValues, ChipActions> = new WeakMap();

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
 * Attaches an assist, filter or suggestion chip's behavior to its shadow root,
 * and to its button, its `.ripple` element and its `icon` slot, which the
 * component finds there:
 * the host's ARIA, focus, ripple, `disabled` and `elevated`, the slot's
 * presence, and what the chip takes from the chip set that holds it.
 */
export function useChipBehavior(
  host: ChipCore,
  root: ShadowRoot,
  target: HTMLButtonElement,
  ripple: HTMLElement,
  iconSlot: HTMLSlotElement,
): void {
  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);
  useFocusForwarding(host, target);
  useRipple(host, ripple, target);
  useHasSlottedPolyfill(host, [iconSlot]);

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

  const notify = useChildContext(
    host,
    chipContext,
    {
      tabStop(value = true) {
        setAttribute(target, 'tabindex', value ? null : '-1');
      },
    },
    {
      focusLast() {
        target.focus();
      },
      hasFocus: () => !!root.activeElement,
    },
  );

  useAttributes(host, { disabled: notify, hidden: notify });
}
