import { Bool } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { switchState, toggleState } from '@ydinjs/core/utils/DOM.js';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import focusStyles from '../core/styles/focus/focus.css.ts' with { type: 'css' };
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { useCore } from '../core/utils/useCore.ts';
import type { FABLike } from './fab-like.ts';
import colorStyles from './styles/color/main.css.ts' with { type: 'css' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import extendedStyles from './styles/extended/main.css.ts' with { type: 'css' };
import sizeStyles from './styles/size/main.css.ts' with { type: 'css' };
import tonalStyles from './styles/tonal/main.css.ts' with { type: 'css' };

export type FABCSSProperties = Readonly<{
  '--md-fab-container-height'?: string;
  '--md-fab-container-width'?: string;
  '--md-fab-icon-size'?: string;
  '--md-fab-icon-label-space'?: string;
  '--md-fab-unfold-duration'?: string;
  '--md-fab-unfold-easing'?: string;
  '--md-fab-level'?: string;
  '--md-fab-hover-level'?: string;
}>;

/**
 * Sets up a FAB's shadow root and its `.host` target, which the template makes
 * the root element: the sheets, ARIA, focus forwarding, the ripple, and the
 * custom states of `extended`, `color`, `size` and `tonal`. `styles` come
 * after the FAB's own sheets.
 *
 * @returns The shadow root.
 */
export function useFABCore(
  host: ControlledElement & FABLike & FocusForwarding,
  template: HTMLTemplateElement,
  styles: ReadonlyArray<CSSStyleSheet | string> = [],
): ShadowRoot {
  const root = useCore(
    host,
    [template],
    {},
    [
      elevationStyles,
      focusStyles,
      defaultStyles,
      colorStyles,
      sizeStyles,
      tonalStyles,
      extendedStyles,
      ...styles,
    ],
    { delegatesFocus: true },
  );

  const target = root.querySelector<HTMLElement>('.host')!;
  useARIA(host, target);

  useFocusForwarding(host, target);

  useRipple(host, target, target);

  const innards = internals(host);

  useAttributes(host, {
    extended: (_, newValue) => {
      toggleState(innards, 'extended', Bool.from(newValue));
      toggleState(innards, 'open', newValue === 'open');
    },
    color: (oldValue, newValue) => switchState(innards, oldValue, newValue),
    size: (oldValue, newValue) => switchState(innards, oldValue, newValue),
    tonal: (_, newValue) => toggleState(innards, 'tonal', Bool.from(newValue)),
  });

  return root;
}
