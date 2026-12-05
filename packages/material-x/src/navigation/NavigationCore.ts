import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useProvider } from '@ydinjs/core/controllers/useContext.js';
import { ControlledElement } from '@ydinjs/core/element.js';
import { EventEmitter } from '@ydinjs/core/emitter.js';
import { useCore } from '../core/utils/useCore.ts';
import {
  NAVIGATION_CTX,
  type NavigationLayoutSubscription,
} from './navigation-context.ts';
import navigationCoreTemplate from './navigation-core.tpl.html' with { type: 'html' };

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
 * `mx-navigation-item` elements, and which gives its items their layout
 * through `NAVIGATION_CTX`. The container's own traits observe the attribute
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

    useCore(
      this,
      template ? [template, navigationCoreTemplate] : [navigationCoreTemplate],
      { role: 'navigation' },
      styles,
    );

    const emitter = new EventEmitter<[isHorizontal: boolean]>();
    // An attribute present at upgrade reaches `attrChanged` before the
    // container connects, so an item that connects reads the current layout.
    let horizontal = false;

    useProvider<NavigationLayoutSubscription>(
      this,
      NAVIGATION_CTX,
      (callback) => {
        callback(horizontal);
        return emitter.on(callback);
      },
    );

    useAttributes(this, {
      [attribute]: (_, value) => {
        horizontal = isHorizontal(value);
        emitter.emit(horizontal);
      },
    });
  }
}
