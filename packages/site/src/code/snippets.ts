import type { BundledLanguage } from 'shiki';

/** A file of a snippet, or a part of one, in one language. */
export type SnippetFile = Readonly<{ language: BundledLanguage; text: string }>;

/** A snippet of a code card (`repo:RD-173` property 4). */
export type Snippet = Readonly<{
  /** The snippet's tab, or its card's label when the card has no tabs. */
  label: string;
  code?: readonly SnippetFile[];
  /**
   * The elements that the snippet shows after its code. The card's _Renders_
   * well renders this same text.
   */
  markup?: string;
}>;

/** The snippet's files in order, its markup last. */
export function snippetFiles({
  code = [],
  markup,
}: Snippet): readonly SnippetFile[] {
  return markup === undefined
    ? code
    : [...code, { language: 'html', text: markup }];
}

/** The snippet's text, as a card shows and copies it. */
export function snippetText(snippet: Snippet): string {
  return snippetFiles(snippet)
    .map(({ text }) => text)
    .join('\n\n');
}

/** The hero's card on Home. */
export const HERO_SNIPPETS: readonly Snippet[] = [
  {
    label: 'HTML',
    code: [
      {
        language: 'html',
        text: `<script type="module">
  import '@ydinjs/material-x/button/button.js';
</script>`,
      },
    ],
    markup: '<mx-button>Save</mx-button>',
  },
  {
    label: 'React',
    code: [
      {
        language: 'tsx',
        text: `import '@ydinjs/material-x/button/button.js';

export const Save = () => <mx-button>Save</mx-button>;`,
      },
    ],
  },
  {
    label: 'Vue',
    code: [
      {
        language: 'vue',
        text: `<script setup>
import '@ydinjs/material-x/button/button.js';
</script>

<template>
  <mx-button>Save</mx-button>
</template>`,
      },
    ],
  },
];

/** The commands that install the published package. */
export const INSTALL_SNIPPETS: readonly Snippet[] = [
  {
    label: 'npm',
    code: [{ language: 'shellscript', text: 'npm install @ydinjs/material-x' }],
  },
  {
    label: 'pnpm',
    code: [{ language: 'shellscript', text: 'pnpm add @ydinjs/material-x' }],
  },
  {
    label: 'yarn',
    code: [{ language: 'shellscript', text: 'yarn add @ydinjs/material-x' }],
  },
];

export const IMPORT_SNIPPETS: readonly Snippet[] = [
  {
    label: 'JavaScript',
    code: [
      {
        language: 'js',
        text: `import '@ydinjs/material-x/button/button.js';
import '@ydinjs/material-x/button/switch-button.js';`,
      },
    ],
  },
];

export const USE_SNIPPETS: readonly Snippet[] = [
  {
    label: 'HTML',
    markup: `<mx-button>Save</mx-button>
<mx-button color="tonal">Cancel</mx-button>
<mx-switch-button checked>Notifications</mx-switch-button>`,
  },
];

export const THEME_SNIPPETS: readonly Snippet[] = [
  {
    label: 'CSS',
    code: [
      {
        language: 'css',
        text: `:root {
  --md-sys-color-primary: #3f6900;
  --md-sys-color-on-primary: #ffffff;
}`,
      },
    ],
  },
];

export const FRAMEWORK_SNIPPETS: readonly Snippet[] = [
  {
    label: 'React',
    code: [
      {
        language: 'tsx',
        text: `import { useState } from 'react';
import '@ydinjs/material-x/switch/switch.js';
// The JSX types of the elements, for TypeScript
import type {} from '@ydinjs/material-x/react.js';

export function Notifications() {
  const [checked, setChecked] = useState(false);

  return (
    <mx-switch
      aria-label="Notifications"
      checked={checked}
      onChange={() => setChecked(!checked)}
    />
  );
}`,
      },
    ],
  },
  {
    label: 'Vue',
    code: [
      {
        language: 'js',
        text: `// vite.config.js
import vue from '@vitejs/plugin-vue';

const isCustomElement = (tag) => tag.startsWith('mx-');

export default {
  plugins: [vue({ template: { compilerOptions: { isCustomElement } } })],
};`,
      },
      {
        language: 'vue',
        text: `<!-- Notifications.vue -->
<script setup>
import { ref } from 'vue';
import '@ydinjs/material-x/switch/switch.js';

const checked = ref(false);
</script>

<template>
  <mx-switch
    aria-label="Notifications"
    :checked="checked"
    @change="checked = !checked"
  />
</template>`,
      },
    ],
  },
  {
    label: 'Angular',
    code: [
      {
        language: 'angular-ts',
        text: `import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import '@ydinjs/material-x/switch/switch.js';

@Component({
  selector: 'app-notifications',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <mx-switch
      aria-label="Notifications"
      [checked]="checked()"
      (change)="checked.set(!checked())"
    ></mx-switch>
  \`,
})
export class Notifications {
  readonly checked = signal(false);
}`,
      },
    ],
  },
];
