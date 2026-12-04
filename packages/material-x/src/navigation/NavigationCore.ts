import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useProvider } from '@ydinjs/core/controllers/useContext.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { EventEmitter } from '@ydinjs/core/emitter.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  ChangedAttribute,
  ContextData,
} from '../core/utils/useContext.ts';
import { useCore } from '../core/utils/useCore.ts';
import {
  NAVIGATION_CTX,
  type NavigationLike,
  type NavigationLikeProps,
} from './navigation-context.ts';
import navigationCoreTemplate from './navigation-core.tpl.html' with { type: 'html' };

export type NavigationCoreTraits = readonly [typeof NavigationLike];

export type NavigationCoreProperties = NavigationLikeProps;

const NavigationConstructor: Composed<
  ControlledElementConstructor,
  NavigationCoreTraits
> = compose(ControlledElement);

/**
 * A navigation container: a `navigation` landmark whose default slot takes
 * `mx-navigation-item` elements, and which gives its items its `layout` through
 * `NAVIGATION_CTX`. An element whose shadow tree has more than the slot gives
 * its own template, which comes before the shared one.
 */
export class NavigationCore extends NavigationConstructor {
  constructor(
    styles: ReadonlyArray<CSSStyleSheet | string>,
    template?: HTMLTemplateElement,
  ) {
    super();

    useCore(
      this,
      template ? [template, navigationCoreTemplate] : [navigationCoreTemplate],
      { role: 'navigation' },
      styles,
    );

    const emitter = new EventEmitter<ChangedAttribute>();

    useProvider<ContextData<NavigationCore>>(this, NAVIGATION_CTX, {
      emitter,
      provider: this,
    });

    useAttributes(this, {
      layout: (oldValue, newValue) =>
        emitter.emit('layout', oldValue, newValue),
    });
  }
}
