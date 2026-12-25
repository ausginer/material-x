/**
 * Keeps the release of the parent that holds a child: the only record of that
 * parent, which gives no read of it. Only `useChildren` holds and frees it.
 *
 * @internal
 */
export class Holder {
  #release: (() => void) | undefined;

  /**
   * Runs the release that it keeps, if any, and then keeps `release`. It
   * forgets the kept release before it runs it, so a release that reaches this
   * holder finds nothing to run.
   */
  hold(release: () => void): void {
    // oxlint-disable-next-line ydin/no-alias -- the field is cleared before the release runs
    const held = this.#release;
    this.#release = undefined;
    held?.();
    this.#release = release;
  }

  /** Forgets the kept release without running it. */
  free(): void {
    this.#release = undefined;
  }
}
