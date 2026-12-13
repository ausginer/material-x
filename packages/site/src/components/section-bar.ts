/**
 * The section bar's selection (`repo:RD-172` property 6, `repo:RD-160`):
 * the tab of the section whose heading last crossed the top of the window is
 * selected and current. The page's HTML selects the first, and the selection
 * changes only when a section reaches the top, so loading the page changes
 * nothing.
 */
type Tab = HTMLElement & { selected: boolean };

export function setUpSectionBar(document: Document): void {
  const tabs = [...document.querySelectorAll<Tab>('.section-bar mx-link-tab')];

  if (tabs.length === 0) {
    return;
  }

  const sections = new Map(
    tabs.map((tab) => [
      document.querySelector(tab.getAttribute('href')!)!,
      tab,
    ]),
  );

  const select = (current: Tab) => {
    for (const tab of tabs) {
      if (tab.selected !== (tab === current)) {
        tab.selected = tab === current;

        if (tab === current) {
          tab.setAttribute('aria-current', 'true');
        } else {
          tab.removeAttribute('aria-current');
        }
      }
    }
  };

  // The band is the top quarter of the window, below the top app bar.
  const observer = new IntersectionObserver(
    (records) => {
      const crossing = records.filter(({ isIntersecting }) => isIntersecting);
      const last = crossing.at(-1);

      if (last) {
        select(sections.get(last.target)!);
      }
    },
    { rootMargin: '-64px 0px -75% 0px' },
  );

  for (const section of sections.keys()) {
    observer.observe(section);
  }
}
