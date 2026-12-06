/*
 * The rail is expanded on a page that expands it in expanded and wider
 * windows, and collapsed in medium ones (`repo:RD-139` property 3). The
 * attributes are written before the rail and the FAB are defined, so they
 * upgrade in their final layout, and again when the window crosses 840px.
 */
const rail = document.querySelector('mx-navigation-rail')!;
const fab = rail.querySelector('mx-link-fab')!;
const isExpandable = rail.hasAttribute('data-expandable');
const expandedWindow = matchMedia('(width >= 840px)');

function updateRail(): void {
  const isExpanded = isExpandable && expandedWindow.matches;

  rail.toggleAttribute('expanded', isExpanded);
  fab.setAttribute('extended', isExpanded ? 'open' : 'closed');

  // PROTOTYPE P1 of `repo:RD-143`: a prerendered item draws the layout that
  // its marker names until it upgrades, so the marker follows the rail.
  for (const item of rail.querySelectorAll('mx-navigation-item')) {
    const states = (item.dataset['mxState'] ?? '')
      .split(' ')
      .filter((state) => state !== 'horizontal' && state !== 'vertical');

    item.dataset['mxState'] = [
      isExpanded ? 'horizontal' : 'vertical',
      ...states,
    ].join(' ');
  }
}

expandedWindow.addEventListener('change', updateRail);
updateRail();

// A module, so its bindings stay out of the global scope.
export {};
