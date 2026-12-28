/**
 * Throws, naming the file and the address, when `entries`, which `file` gives
 * by the components' addresses, has one for an address that is no component of
 * the site (`repo:RD-272` property 2). `file` is relative to the site's root.
 */
export function checkAddresses(
  file: string,
  entries: Readonly<Record<string, unknown>>,
  components: readonly string[],
): void {
  for (const address of Object.keys(entries)) {
    if (!components.includes(address)) {
      throw new Error(
        `${address} isn't a component whose page the spec copy holds: remove it from packages/site/${file}`,
      );
    }
  }
}
