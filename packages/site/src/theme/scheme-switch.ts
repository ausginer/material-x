import { batch, computed, effect, signal } from '@preact/signals-core';
// Defines the switch before this module sets its property. The bundler can run
// this module before the chrome's own imports.
import '@ydinjs/material-x/button/switch-icon-button.js';
import type SwitchIconButton from '@ydinjs/material-x/button/switch-icon-button.js';
import { SCHEME_KEY } from './apply-stored-scheme.ts';

type Scheme = 'light' | 'dark';

/** A control of the scheme choice: the top bar's switch, or the picker's. */
type SchemeControl = Pick<SwitchIconButton, 'checked' | 'addEventListener'>;

const root = document.documentElement;
const systemQuery = matchMedia('(prefers-color-scheme: dark)');

function toScheme(isDark: boolean): Scheme {
  return isDark ? 'dark' : 'light';
}

function readChoice(): Scheme | undefined {
  const { scheme } = root.dataset;

  return scheme === 'light' || scheme === 'dark' ? scheme : undefined;
}

const system = signal(toScheme(systemQuery.matches));
// The head's inline script has applied the stored choice to the root.
const choice = signal(readChoice());
const scheme = computed(() => choice.value ?? system.value);

systemQuery.addEventListener('change', ({ matches }) => {
  system.value = toScheme(matches);
});

// A page that the browser restores from its back/forward cache takes the
// choice that the head's script applied again (#807).
addEventListener('pageshow', ({ persisted }) => {
  if (persisted) {
    batch(() => {
      system.value = toScheme(systemQuery.matches);
      choice.value = readChoice();
    });
  }
});

effect(() => {
  if (choice.value) {
    root.dataset['scheme'] = choice.value;
  } else {
    delete root.dataset['scheme'];
  }
});

/*
 * Pressing a control chooses the other scheme. A choice equal to the system's
 * setting is removed rather than stored, so the page follows the system again
 * (`repo:RD-48` property 4). Without storage the choice holds for the visit.
 */
function chooseOther(): void {
  const next: Scheme = scheme.value === 'dark' ? 'light' : 'dark';
  const stored = next === system.value ? undefined : next;

  choice.value = stored;

  try {
    if (stored) {
      localStorage.setItem(SCHEME_KEY, stored);
    } else {
      localStorage.removeItem(SCHEME_KEY);
    }
  } catch {
    // Without storage the choice holds for the visit.
  }
}

/**
 * Makes `control` one more control of the one scheme choice (`repo:RD-109`
 * property 1): it shows the scheme in effect, and pressing it chooses the
 * other, as pressing any other control does.
 */
export function bindSchemeControl(control: SchemeControl): void {
  effect(() => {
    control.checked = scheme.value === 'dark';
  });
  control.addEventListener('change', chooseOther);
}

bindSchemeControl(
  document.querySelector<SwitchIconButton>('mx-switch-icon-button.scheme')!,
);
