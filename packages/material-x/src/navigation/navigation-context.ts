import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  createContext,
  type Context,
} from '@ydinjs/core/controllers/useContext.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import type { ContextData } from '../core/utils/useContext.ts';

/** The layout of a container's items. Omitted, the items are vertical. */
export type NavigationLayout = 'horizontal';

@trait
export class NavigationLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<NavigationLayout>)
  accessor layout!: NavigationLayout | null;
}

export type NavigationLikeProps = Props<typeof NavigationLike>;

/** A navigation container gives its items its `layout` through this context. */
export const NAVIGATION_CTX: Context<
  ContextData<ControlledElement & NavigationLike>
> = createContext();

/** The elements that provide `NAVIGATION_CTX` to their items. */
export const NAVIGATION_ELEMENTS: readonly string[] = ['mx-navigation-bar'];
