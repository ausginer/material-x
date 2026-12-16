/**
 * The section bar's selection (`repo:RD-172` property 6, `repo:RD-160`): the
 * tab of the section in view is selected and current. A press on a tab, or an
 * address that names a section, decides the section until the visitor scrolls.
 * After that it is the last one that has reached the place where its tab's
 * link puts it, and the last of all at the page's end. The page's HTML selects
 * the first, so loading the page at its top changes nothing.
 */
type Tab = HTMLElement & { selected: boolean };

export function setUpSectionBar(document: Document): void {
  const tabs = [...document.querySelectorAll<Tab>('.section-bar mx-link-tab')];

  if (tabs.length === 0) {
    return;
  }

  const page = document.documentElement;
  const sections = tabs.map((tab) =>
    document.querySelector(tab.getAttribute('href')!)!,
  );
  // The section that a press or the address chose, until the visitor scrolls.
  let chosen = sections.find(({ id }) => `#${id}` === location.hash);

  const select = (section: Element) => {
    tabs.forEach((tab, index) => {
      const isCurrent = sections[index] === section;

      if (tab.selected !== isCurrent) {
        tab.selected = isCurrent;

        if (isCurrent) {
          tab.setAttribute('aria-current', 'true');
        } else {
          tab.removeAttribute('aria-current');
        }
      }
    });
  };

  // How far the section's start is below the place where its link puts it.
  // Engines round a scroll position differently, so under 1px is none.
  const offsetOf = (section: Element) => {
    const offset =
      section.getBoundingClientRect().top -
      Number.parseFloat(getComputedStyle(section).scrollMarginBlockStart) -
      Number.parseFloat(getComputedStyle(page).scrollPaddingBlockStart);

    return Math.abs(offset) < 1 ? 0 : offset;
  };

  const update = () => {
    const isAtEnd = page.scrollHeight - page.clientHeight - scrollY < 1;

    if (chosen) {
      const offset = offsetOf(chosen);

      // The link itself scrolls the page, to the section's place or, for a
      // section that can't reach it, to the page's end.
      if (offset === 0 || (isAtEnd && offset > 0)) {
        return;
      }

      chosen = undefined;
    }

    select(
      isAtEnd
        ? sections.at(-1)!
        : (sections.findLast((section) => offsetOf(section) <= 0) ??
            sections[0]!),
    );
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', ({ ctrlKey, metaKey, shiftKey }) => {
      // With one of these keys, the link opens elsewhere.
      if (!(ctrlKey || metaKey || shiftKey)) {
        chosen = sections[index]!;
        select(chosen);
      }
    });
  });

  if (chosen) {
    select(chosen);
  } else if (scrollY > 0) {
    // The browser restored the visitor's place before this script ran.
    update();
  }

  document.addEventListener('scroll', update, { passive: true });
}
