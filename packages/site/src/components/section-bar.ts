/**
 * The section bar's tabs and the section that they show (`repo:RD-190`). The
 * page inlines this function's source in `.component-body`, before the
 * sections, so it runs before the sections are parsed, needs neither the
 * page's entry nor anything outside itself, and works while the entry loads
 * or after it fails. Without scripts, and in print, no rule hides a section.
 *
 * The `<style>` before the script shows the first section, which the build
 * wrote. The script rewrites it to show the section that the address names,
 * or the one that holds the element it names, and the first section for any
 * other address. A rule rather than a mark on the section, because the
 * sections don't exist yet when the page loads, and a rule applies to each one
 * as it is parsed, so no other section is drawn first.
 *
 * A press on a tab adds its address to the history without the link's scroll,
 * so the tabs stay where they are, and Back and Forward to that entry leave
 * the page where it is too. A fragment navigation from elsewhere, such as an
 * edited address, has scrolled to nothing in Firefox and WebKit if its element
 * was hidden, so the page scrolls to it once it is shown. Back and Forward
 * scroll as the browser restores them, so the page tells an entry that it has
 * already shown by its state, which a fragment navigation leaves `null`.
 */
export function setUpSectionBar(): void {
  const tabs = [
    ...document.querySelectorAll<HTMLElement>('.section-bar mx-link-tab'),
  ];
  const hrefs = tabs.map((tab) => tab.getAttribute('href')!);
  const [first] = hrefs as [string];
  const rule = document.currentScript!.previousElementSibling!;
  const firstShown = rule.textContent;
  const SHOWN = 'section';

  const show = () => {
    const name = location.hash.slice(1);
    const id = CSS.escape(name);
    // While the page loads, the element may not be parsed yet.
    const section = name
      ? document.getElementById(name)?.closest('.component-section')
      : null;
    let current = first;

    if (section) {
      current = `#${section.id}`;
    } else if (hrefs.includes(location.hash)) {
      current = location.hash;
    }

    // While the page loads, an element that isn't parsed yet may still be in
    // a section, so the first section waits until the page is parsed.
    const otherwiseFirst =
      document.readyState === 'loading'
        ? ''
        : `,.component-body:not(:has(>#${id}.component-section,>.component-section #${id}))>${first}`;

    rule.textContent = name
      ? `.component-section:is(#${id},:has(#${id}))${otherwiseFirst}{display:block}`
      : firstShown;

    tabs.forEach((tab, index) => {
      const isCurrent = hrefs[index] === current;

      tab.toggleAttribute('selected', isCurrent);

      if (isCurrent) {
        tab.setAttribute('aria-current', 'true');
      } else {
        tab.removeAttribute('aria-current');
      }
    });
  };

  const followAddress = () => {
    const isNew = history.state === null;

    show();

    if (isNew) {
      history.replaceState(SHOWN, '');
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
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

      if (location.hash !== href) {
        history.pushState(SHOWN, '', href);
        // Back and Forward to this entry leave the page where it is, as a
        // press does. Chromium would scroll to the section instead.
        history.scrollRestoration = 'manual';
      }

      show();
    });
  });

  if (history.state === null) {
    history.replaceState(SHOWN, '');
  }

  show();
  document.addEventListener(
    'readystatechange',
    () => {
      // The element that the address names is parsed by now. While the entry
      // loads, Chromium and WebKit don't scroll to it.
      show();

      if (!scrollY) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
      }
    },
    { once: true },
  );
  addEventListener('popstate', followAddress);
  addEventListener('hashchange', followAddress);
}
