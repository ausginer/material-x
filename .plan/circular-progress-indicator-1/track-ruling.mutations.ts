/**
 * The witnesses of the ruling on the flat indeterminate track (`RD-88`
 * properties 3 and 5): each draws the track that the ruling refuses, and the
 * row that reads it fails. Run with `@ydinjs/mutator`.
 */
import type { MutationFile, Selector } from '@ydinjs/mutator';

const CSS =
  'packages/material-x/src/progress-indicator/styles/circular/main.styles.css';
const BEHAVIOUR =
  'packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts';

const behaviour = (row: string): Selector => ({ file: BEHAVIOUR, row });

const NO_FLAT_TRACK = `:host(:state(indeterminate):not(:state(wavy))) .track {
  display: none;
}`;

const file: MutationFile = {
  runs: [
    {
      dir: 'packages/material-x',
      tests: [
        'tests/progress-indicator/circular-progress-indicator.browser.test.ts',
      ],
    },
  ],
  engines: ['chromium', 'firefox', 'webkit'],
  mutations: [
    {
      name: "CP-T11: the override draws a flat indeterminate track, as a Compose caller's trackColor does",
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: NO_FLAT_TRACK,
          replacement: `:host(:state(indeterminate):not(:state(wavy))) .track {
  stroke: var(--md-progress-indicator-track-color, transparent);
}`,
        },
      ],
      expect: {
        fails: [
          behaviour('should draw no track while flat'),
          behaviour(
            'should draw no track in --md-progress-indicator-track-color while flat',
          ),
        ],
      },
    },
    {
      name: 'CP-T11: forced colours draw a flat indeterminate track',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: NO_FLAT_TRACK,
          replacement: `@media not (forced-colors: active) {
  ${NO_FLAT_TRACK.replaceAll('\n', '\n  ')}
}`,
        },
      ],
      expect: {
        fails: [
          behaviour(
            'should draw no track in GrayText while flat under forced colors',
          ),
        ],
      },
      // Playwright emulates forced colors in Chromium and Firefox, not WebKit.
      engines: ['chromium', 'firefox'],
    },
  ],
};

export default file;
