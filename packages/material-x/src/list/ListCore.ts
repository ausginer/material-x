import type { ControlledElement } from '@ydinjs/core/element.js';
import { useCore } from '../core/utils/useCore.ts';
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };

export type ListCoreCSSProperties = Readonly<{
  '--md-list-container-color'?: string;
  '--md-list-container-shape'?: string;
}>;

/**
 * Gives a list its shadow root, with `template`, the role and the styles that
 * `mx-list` and `mx-sortable-list` share, and then `styles`.
 *
 * @returns The host's shadow root.
 */
export function useListCore(
  host: ControlledElement,
  template: HTMLTemplateElement,
  styles: ReadonlyArray<CSSStyleSheet | string> = [],
): ShadowRoot {
  return useCore(host, [template], { role: 'list' }, [
    defaultStyles,
    ...styles,
  ]);
}
