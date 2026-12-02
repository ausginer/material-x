/**
 * The feature proof's three doubted mutations of `mx-linear-progress-indicator`
 * (#410), as `reviews/feature-proof.mutations.ts` states them, with the rows
 * that the remediation adds or changes expected to fail under each. Run with
 * `@ydinjs/mutator` in Chromium, Firefox and WebKit.
 */
import type { MutationFile, Selector } from '@ydinjs/mutator';

const DIR = 'packages/material-x/src/progress-indicator';
const CORE = `${DIR}/ProgressIndicatorCore.ts`;
const CSS = `${DIR}/styles/linear/main.styles.css`;

const TESTS = 'packages/material-x/tests/progress-indicator';
const BEHAVIOUR = `${TESTS}/linear-progress-indicator.browser.test.ts`;
const SPEC = `${TESTS}/linear-progress-indicator.spec.browser.test.ts`;

const behaviour = (row: string): Selector => ({ file: BEHAVIOUR, row });
const spec = (row: string): Selector => ({ file: SPEC, row });

const file: MutationFile = {
  runs: [
    {
      dir: 'packages/material-x',
      tests: [
        'tests/progress-indicator/linear-progress-indicator.browser.test.ts',
        'tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts',
      ],
    },
  ],
  engines: ['chromium', 'firefox', 'webkit'],
  mutations: [
    {
      name: 'proof-2: the progress is not clamped',
      group: 'mechanism',
      edits: [
        {
          file: CORE,
          text: 'Math.min(Math.max(value / max, 0), 1)',
          replacement: 'value / max',
        },
      ],
      expect: {
        fails: [
          behaviour('should draw the clamped progress for a value over max'),
          behaviour('should draw the clamped progress for a value under 0'),
        ],
      },
    },
    {
      name: 'proof-1: a flat indicator transitions its value under reduced motion',
      group: 'engine',
      edits: [
        {
          file: CSS,
          text: '  .indicator,\n  :host(:state(wavy)) .indicator {\n    transition: none;',
          replacement:
            '  :host(:state(wavy)) .indicator {\n    transition: none;',
        },
      ],
      expect: {
        fails: [behaviour("should change a flat indicator's value at once")],
      },
    },
    {
      name: 'proof-3: the wavy stop indicator does not shrink',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: ':host(:state(wavy)) .stop {',
          replacement: ':host(:state(wavy)) .no-stop {',
        },
      ],
      expect: {
        fails: [
          spec(
            'should shrink the wavy stop indicator toward the end to the distance that the progress leaves',
          ),
        ],
      },
    },
  ],
};

export default file;
