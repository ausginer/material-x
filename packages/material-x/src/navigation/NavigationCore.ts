import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { ControlledElement } from '@ydinjs/core/element.js';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';
import navigationCoreTemplate from './navigation-core.tpl.html' with { type: 'html' };
import { navigationContext } from './utils.ts';

/**
 * How a container computes its items' layout: the name of the attribute it
 * reads, and a function that returns `true` for horizontal items from the
 * attribute's value.
 */
export type NavigationLayoutSource = readonly [
  attribute: string,
  isHorizontal: (value: string | null) => boolean,
];

/**
 * A navigation container: a `navigation` landmark whose default slot takes
 * `mx-navigation-item` elements, and which gives its items their layout. The
 * container's own traits observe the attribute that the layout source names. An element whose shadow tree has more than
 * the slot gives its own template, which comes before the shared one.
 */
export class NavigationCore extends ControlledElement {
  constructor(
    styles: ReadonlyArray<CSSStyleSheet | string>,
    [attribute, isHorizontal]: NavigationLayoutSource,
    template?: HTMLTemplateElement,
  ) {
    super();

    const root = useCore(
      this,
      template ? [template, navigationCoreTemplate] : [navigationCoreTemplate],
      { role: 'navigation' },
      styles,
    );

    const items = useChildren(
      this,
      root.querySelector('slot:not([name])')!,
      navigationContext,
    );

    useAttributes(this, {
      [attribute]: (_, value) => {
        items.give({ horizontal: isHorizontal(value) });
      },
    });
  }
}
