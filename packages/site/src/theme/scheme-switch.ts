import { computed, effect, signal } from '@preact/signals-core';
import type SwitchIconButton from '@ydinjs/material-x/button/switch-icon-button.js';
import { SCHEME_KEY } from './apply-stored-scheme.ts';

type Scheme = 'light' | 'dark';

const root = document.documentElement;
const systemQuery = matchMedia('(prefers-color-scheme: dark)');
const toggle = document.querySelector<SwitchIconButton>(
  'mx-switch-icon-button.scheme',
)!;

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

effect(() => {
  if (choice.value) {
    root.dataset['scheme'] = choice.value;
  } else {
    delete root.dataset['scheme'];
  }
});

effect(() => {
  toggle.checked = scheme.value === 'dark';
});

/*
 * Pressing the switch chooses the other scheme. A choice equal to the system's
 * setting is removed rather than stored, so the page follows the system again
 * (`repo:RD-48` property 4). Without storage the choice holds for the visit.
 */
toggle.addEventListener('change', () => {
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
});
