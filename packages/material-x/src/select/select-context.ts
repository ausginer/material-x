import {
  createContext,
  type Context,
} from '@ydinjs/core/controllers/useContext.js';

/**
 * The context that `mx-select` provides to its options: a call that has the
 * select read its options again. An option calls it when it connects and when
 * it disconnects, because an option parsed with its select upgrades after the
 * select connects, and no mutation of the select's tree reports the upgrade.
 */
export const SELECT_CTX: Context<() => void> = createContext();

/** The element that provides `SELECT_CTX` to its options. */
export const SELECT_ELEMENTS: readonly string[] = ['mx-select'];
