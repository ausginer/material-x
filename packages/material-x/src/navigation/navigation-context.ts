import {
  createContext,
  type Context,
} from '@ydinjs/core/controllers/useContext.js';
import type { Unsubscribe } from '@ydinjs/core/emitter.js';

/**
 * Receives the layout of a container's items: `true` for horizontal items,
 * `false` for vertical ones.
 */
export type NavigationLayoutCallback = (isHorizontal: boolean) => void;

/**
 * Calls `callback` with the container's current layout at once, and again on
 * each change, until the returned function is called.
 */
export type NavigationLayoutSubscription = (
  callback: NavigationLayoutCallback,
) => Unsubscribe;

/**
 * A navigation container gives its items their layout through this context.
 * The container computes the layout from its own attributes, so an item reads
 * no attribute of the container.
 */
export const NAVIGATION_CTX: Context<NavigationLayoutSubscription> =
  createContext();

/** The elements that provide `NAVIGATION_CTX` to their items. */
export const NAVIGATION_ELEMENTS: readonly string[] = [
  'mx-navigation-bar',
  'mx-navigation-rail',
];
