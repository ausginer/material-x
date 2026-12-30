import type {
  AccessibilityNode,
  WebKitAccessibility,
} from './accessibility-commands.node.ts';
import type {
  MaterialTokenRequest,
  MaterialTokenResponse,
  TokenContractRequest,
  TokenContractResponse,
} from './visual-contracts.node.ts';

declare module 'vitest/browser' {
  interface BrowserCommands {
    resolveTokenContract(
      request: TokenContractRequest,
    ): Promise<TokenContractResponse>;
    /** Resolves Material tokens by name, in the form a package's values take. */
    resolveMaterialTokens(
      request: MaterialTokenRequest,
    ): Promise<MaterialTokenResponse>;
    /**
     * Moves the pointer to the viewport point and holds a button down, the left
     * one by default.
     */
    pointerPress(
      x: number,
      y: number,
      button?: 'left' | 'right',
    ): Promise<void>;
    /**
     * Moves the pointer to the viewport point in `steps` moves, holding the
     * button that {@link pointerPress} holds.
     */
    pointerMove(x: number, y: number, steps: number): Promise<void>;
    /**
     * Holds a key down, by Playwright's name for it. A call for a key that is
     * down is a repeat, where `userEvent.keyboard('{Enter>}')` releases the key
     * first. Playwright only.
     */
    keyPress(key: string): Promise<void>;
    /** Releases the key that {@link keyPress} holds. Playwright only. */
    keyRelease(key: string): Promise<void>;
    /** Emulates `prefers-reduced-motion`. Playwright only. */
    emulateReducedMotion(reduced: boolean): Promise<void>;
    /** Dispatches one event of a pen at the viewport point. Chromium only. */
    pen(type: 'down' | 'up', x: number, y: number): Promise<void>;
    /**
     * Asks the engine for a full garbage collection, which may still leave an
     * unreachable object. Playwright only.
     */
    requestGC(): Promise<void>;
    /**
     * Opens `html` as a page of its own, whose `never.png` is never answered,
     * and gives the time from its `content` mark to its first contentful
     * paint, or `null` when it has none 1.5 s after the mark. Playwright only.
     */
    readFirstContentfulPaint(html: string): Promise<number | null>;
    /** Emulates `forced-colors`. Playwright only. */
    emulateForcedColors(forced: boolean): Promise<void>;
    /**
     * Dispatches one touch event with fingers at their viewport points: those
     * that are down, and for `touchEnd` those that lift, or all of them if none
     * is given. A finger's id is its index unless a third member gives it.
     * Chromium only.
     */
    touch(
      type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
      ...points: ReadonlyArray<readonly [number, number, id?: number]>
    ): Promise<void>;
    /** Releases the button, the left one by default, that {@link pointerPress} holds. */
    pointerRelease(button?: 'left' | 'right'): Promise<void>;
    /**
     * Chromium's accessibility tree below the first element of the test's
     * document that matches `selector`, with ignored nodes left out. Text nodes
     * are left out unless `withText` is true.
     */
    readAccessibilityTree(
      selector: string,
      withText?: boolean,
    ): Promise<AccessibilityNode>;
    /**
     * What WebKit exposes for the first element that matches `selector` in the
     * shadow tree of the first element of the test's document that matches
     * `host`, or `null` when WebKit hides that element from an assistive
     * technology.
     */
    readWebKitAccessibility(
      host: string,
      selector: string,
    ): Promise<WebKitAccessibility | null>;
  }
}
