/**
 * Shows the stored selection and the scheme in effect in Home's recolour bar
 * at its first frame (`repo:RD-170` property 9). Home inlines this function's
 * source after the bar, so it runs before the elements are defined and refers
 * to nothing outside itself. Home's stylesheet displays the bar's controls only
 * once the parser has passed this script, because an engine can style or draw
 * the bar before it parses the script. It writes what the elements' own scripts later
 * read and write: their attributes, and the states that the snapshot gives
 * them as `marker`. The head's script has checked the entry.
 */
export function showStoredSelection(
  key: string,
  marker: string,
  hexes: Readonly<Record<string, string>>,
  labels: Readonly<Record<string, string>>,
): void {
  const bar = document.querySelector('.recolour')!;
  const check = (control: Element, isChecked: boolean) => {
    const states = new Set(control.getAttribute(marker)?.split(' '));

    if (isChecked) {
      states.add('checked');
    } else {
      states.delete('checked');
    }

    control.toggleAttribute('checked', isChecked);
    control.setAttribute(marker, [...states].join(' '));
  };

  const { scheme } = document.documentElement.dataset;

  if (
    scheme
      ? scheme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    check(bar.querySelector('mx-switch')!, true);
  }

  try {
    const { seed, variant } = JSON.parse(
      localStorage.getItem(key) ?? '{}',
    ) as Readonly<{ seed: string; variant: string }>;

    if (Object.hasOwn(hexes, seed) && Object.hasOwn(labels, variant)) {
      // The attribute, so that `home-entry.ts` can tell a seed that the visitor
      // presses from this one.
      for (const radio of bar.querySelectorAll('input')) {
        radio.toggleAttribute('checked', radio.value === seed);
      }

      bar
        .querySelector('mx-connected-button-group')!
        .setAttribute('value', variant);

      for (const member of bar.querySelectorAll('mx-switch-button')) {
        check(member, member.getAttribute('value') === variant);
      }

      bar.querySelector('.selection')!.textContent =
        `${hexes[seed]} · ${labels[variant]}`;
    }
  } catch {
    // Without storage the page has the default theme.
  }
}
