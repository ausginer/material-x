import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { ControlledElement, internals } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';
import navigationCoreTemplate from './navigation-core.tpl.html' with { type: 'html' };
import { HORIZONTAL_STATE, navigationItems } from './utils.ts';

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
 * `mx-navigation-item` elements, and which gives its items their layout as a
 * custom state. The container's own traits observe the attribute
 * that the layout source names. An element whose shadow tree has more than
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

    // An attribute present at upgrade reaches `attrChanged` before the
    // container reads its items.
    let horizontal = false;

    const getItems = useChildren(
      this,
      root.querySelector('slot:not([name])')!,
      navigationItems,
      {
        join(item) {
          toggleState(internals(item), HORIZONTAL_STATE, horizontal);
        },
        leave(item) {
          toggleState(internals(item), HORIZONTAL_STATE, false);
        },
      },
    );

    useAttributes(this, {
      [attribute]: (_, value) => {
        horizontal = isHorizontal(value);

        for (const item of getItems()) {
          toggleState(internals(item), HORIZONTAL_STATE, horizontal);
        }
      },
    });
  }
}
