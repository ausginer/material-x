/**
 * The section bar's tabs and the section that they show (`repo:RD-190`). The
 * page inlines this function's source in `.component-body`, before the
 * sections, so it runs before the sections are parsed, needs neither the
 * page's entry nor anything outside itself, and works while the entry loads
 * or after it fails. Without scripts, and in print, no rule hides a section.
 *
 * It finds the page's two `<style>` elements by their ids, because a browser
 * extension can add elements of its own beside them before the script runs
 * (#1263). `marker` is the attribute that holds the snapshot's states.
 *
 * The `<style>` of `ruleId` shows the first section, which the build wrote.
 * The script rewrites it to show the section that the address names, or the
 * one that holds the element it names, and the first section for any other
 * address. A rule rather than a mark on the section, because the sections
 * don't exist yet when the page loads, and a rule applies to each one as it is
 * parsed, so no other section is drawn first.
 *
 * A press on a tab adds its address to the history without the link's scroll,
 * so the tabs stay where they are, and Back and Forward to that entry leave
 * the page where it is too. A fragment navigation from elsewhere, such as an
 * edited address, has scrolled to nothing in Firefox and WebKit if its element
 * was hidden, so the page scrolls to it once it is shown. Back and Forward
 * scroll as the browser restores them, so the page tells an entry that it has
 * already shown by its state, which a fragment navigation leaves `null`.
 *
 * An entry whose state has a `place` is one that the reader left by a link of
 * the page tree's sheet (`repo:RD-294` property 4). Chromium would return to the
 * section's start there, so the page scrolls to the place itself, also when
 * the entry is loaded again, and keeps the place current while the reader
 * scrolls. While such an entry loads, its state has the fragment and its
 * address doesn't, because WebKit scrolls to the address's fragment as late as
 * the `load` event.
 *
 * The tabs show as selected the tab of the section shown (`repo:RD-200`).
 * Before a tab upgrades, its declarative root draws its selection from the
 * snapshot's `marker`, so the script moves the `selected` state there too.
 * While the page loads, an address whose element isn't parsed yet may be in
 * any section or in none, so no section is shown and no tab is selected until
 * the element arrives or the page is parsed (`repo:RD-201`). The script then
 * shows the section and selects its tab in one run, so no frame draws one
 * without the other, whenever the observer's callback runs.
 *
 * The `<style>` of `holdId` holds the tabs invisible in their box, on screen
 * with scripts enabled, until the script has selected the tab of the address
 * (`repo:RD-202`). The parser adds the script at its start tag and runs it at
 * its end tag, and only the script knows that it has run, so the hold also
 * covers HTML that stalls inside the script's text. The script ends the hold
 * by disabling that sheet rather than changing its text, so at an address
 * without a fragment the page keeps the nodes that the build wrote.
 */
export function setUpSectionBar(
  marker: string,
  holdId: string,
  ruleId: string,
): void {
  const tabs = [
    ...document.querySelectorAll<HTMLElement>('.section-bar mx-link-tab'),
  ];
  const hrefs = tabs.map((tab) => tab.getAttribute('href')!);
  const [first] = hrefs as [string];
  const rule = document.querySelector(`#${ruleId}`)!;
  const firstShown = rule.textContent;
  const SHOWN = 'section';
  // The address names an element that the parser hasn't reached yet.
  let isPending = false;

  const readEntry = () =>
    history.state as { place?: number; hash?: string } | null;
  const readPlace = () => readEntry()?.place;
  const readHash = () => readEntry()?.hash ?? location.hash;

  const keepPlace = (place: number) => {
    const hash = readHash();

    if (document.readyState === 'complete') {
      history.replaceState({ place }, '', hash);
    } else {
      history.replaceState(
        { place, hash },
        '',
        location.pathname + location.search,
      );
    }
  };
  const keepCurrentPlace = () => {
    if (readPlace() !== undefined) {
      keepPlace(scrollY);
    }
  };

  const show = () => {
    const hash = readHash();
    const name = hash.slice(1);
    const id = CSS.escape(name);
    // While the page loads, the element may not be parsed yet.
    const section = name
      ? document.getElementById(name)?.closest('.component-section')
      : null;
    const isLoading = document.readyState === 'loading';
    let current: string | null = first;

    if (section) {
      current = `#${section.id}`;
    } else if (hrefs.includes(hash)) {
      current = hash;
    } else if (name && isLoading) {
      current = null;
    }

    isPending = current === null;

    // While the page loads, an element that isn't parsed yet may still be in
    // a section, so the first section waits until the page is parsed.
    const otherwiseFirst = isLoading
      ? ''
      : `,.component-body:not(:has(>#${id}.component-section,>.component-section #${id}))>${first}`;

    if (isPending) {
      rule.textContent = '';
    } else if (name) {
      rule.textContent = `.component-section:is(#${id},:has(#${id}))${otherwiseFirst}{display:block}`;
    } else {
      rule.textContent = firstShown;
    }

    tabs.forEach((tab, index) => {
      const isCurrent = hrefs[index] === current;
      const states = tab.getAttribute(marker);

      tab.toggleAttribute('selected', isCurrent);

      if (isCurrent) {
        tab.setAttribute('aria-current', 'true');
      } else {
        tab.removeAttribute('aria-current');
      }

      // The build's own load has no marker yet, and an upgraded tab draws
      // from its custom states.
      if (states !== null && !tab.matches(':defined')) {
        const others = states
          .split(' ')
          .filter((state) => state !== 'selected');
        const next = (isCurrent ? ['selected', ...others] : others).join(' ');

        if (next !== states) {
          tab.setAttribute(marker, next);
        }
      }
    });
  };
  // Shows the section and its tab once the element of the address arrives.
  const parsed = new MutationObserver(() => {
    if (isPending && document.getElementById(readHash().slice(1))) {
      show();
    }
  });

  const followAddress = () => {
    const isNew = history.state === null;
    const place = readPlace();

    show();

    if (isNew) {
      history.replaceState(SHOWN, '');
      // A new entry takes the mode of the one before it.
      history.scrollRestoration = 'auto';
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } else if (place !== undefined) {
      scrollTo(0, place);
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', (event) => {
      const href = hrefs[index]!;

      // With one of these keys, the link opens elsewhere or downloads.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        return;
      }

      event.preventDefault();

      if (readHash() !== href) {
        history.pushState(SHOWN, '', href);
        // Back and Forward to this entry leave the page where it is, as a
        // press does. Chromium would scroll to the section instead.
        history.scrollRestoration = 'manual';
      }

      show();
    });
  });

  const loadedPlace = readPlace();

  if (history.state === null) {
    history.replaceState(SHOWN, '');
  } else if (loadedPlace !== undefined) {
    keepPlace(loadedPlace);
  }

  show();
  document.querySelector<HTMLStyleElement>(`#${holdId}`)!.sheet!.disabled =
    true;
  parsed.observe(rule.parentElement!, { childList: true, subtree: true });
  document.addEventListener(
    'readystatechange',
    () => {
      parsed.disconnect();
      // The element that the address names is parsed by now. While the entry
      // loads, Chromium and WebKit don't scroll to it.
      show();

      const place = readPlace();

      if (place !== undefined) {
        // At a reload, Firefox scrolls to the fragment that the address had,
        // after this event and before the next frame is drawn.
        requestAnimationFrame(() => {
          scrollTo(0, place);
        });
      } else if (!scrollY) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
      }
    },
    { once: true },
  );
  addEventListener('popstate', followAddress);
  addEventListener('hashchange', followAddress);
  addEventListener('scrollend', keepCurrentPlace);
  addEventListener('load', keepCurrentPlace);
}
