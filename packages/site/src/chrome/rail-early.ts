/*
 * PROTOTYPE P2 of `repo:RD-143` (#570), Q2 (b): the page expands its rail
 * before the first paint, in a classic script right after the rail, so the
 * serialized rail, FAB and items draw the expanded layout before they upgrade.
 * The build serializes the page at 800px, where the rail is collapsed, so the
 * script writes what the expanded rail's elements have once upgraded: the
 * rail's `expanded`, the FAB's `extended` and its `open` state, and the items'
 * `horizontal` state in place of `vertical`. Page.astro inlines it when
 * `MX_SNAPSHOT_RAIL=b` at build; `rail-expansion.ts` then keeps the rail
 * current.
 */
export function expandRailEarly(marker: string): void {
  const rail = document.currentScript!.previousElementSibling!;

  if (
    !rail.hasAttribute('data-expandable') ||
    !matchMedia('(width >= 840px)').matches
  ) {
    return;
  }

  const setStates = (element: Element, removed: string, added: string) => {
    const states = (element.getAttribute(marker) ?? '')
      .split(' ')
      .filter((state) => state !== '' && state !== removed && state !== added);
    element.setAttribute(marker, [...states, added].join(' '));
  };
  const fab = rail.querySelector('mx-link-fab')!;

  rail.toggleAttribute('expanded', true);
  fab.setAttribute('extended', 'open');
  setStates(fab, '', 'open');

  for (const item of rail.querySelectorAll('mx-navigation-item')) {
    setStates(item, 'vertical', 'horizontal');
  }
}
