/**
 * The recheck's mutations of `mx-linear-progress-indicator` (#410), on the
 * remediation of proof-1, proof-2 and proof-3, run with `@ydinjs/mutator` in
 * Chromium, Firefox and WebKit. The first three are the feature proof's
 * doubted mutations, now expected to fail the remediation's rows. The rest ask
 * whether each row discriminates its property's parts: each side of the clamp
 * alone, and the shrink's anchor at the end.
 */
import type { MutationFile, Selector } from '@ydinjs/mutator';

const DIR = 'packages/material-x/src/progress-indicator';
const CORE = `${DIR}/ProgressIndicatorCore.ts`;
const CSS = `${DIR}/styles/linear/main.styles.css`;

const TESTS = 'packages/material-x/tests/progress-indicator';
const BEHAVIOUR = `${TESTS}/linear-progress-indicator.browser.test.ts`;
const SPEC = `${TESTS}/linear-progress-indicator.spec.browser.test.ts`;

const behaviour = (row: string): Selector => ({ file: BEHAVIOUR, row });

const OVER = behaviour('should draw the clamped progress for a value over max');
const UNDER = behaviour('should draw the clamped progress for a value under 0');
const FLAT_INSTANT = behaviour(
  "should change a flat indicator's value at once",
);
const SHRINK = {
  file: SPEC,
  row: 'should shrink the wavy stop indicator toward the end',
};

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
      group: 'doubted',
      edits: [
        {
          file: CORE,
          text: 'Math.min(Math.max(value / max, 0), 1)',
          replacement: 'value / max',
        },
      ],
      expect: { fails: [OVER, UNDER] },
    },
    {
      name: 'proof-2: no clamp at 0',
      group: 'mechanism',
      edits: [
        {
          file: CORE,
          text: 'Math.min(Math.max(value / max, 0), 1)',
          replacement: 'Math.min(value / max, 1)',
        },
      ],
      expect: { fails: [UNDER] },
    },
    {
      name: 'proof-2: no clamp at 1',
      group: 'mechanism',
      edits: [
        {
          file: CORE,
          text: 'Math.min(Math.max(value / max, 0), 1)',
          replacement: 'Math.max(value / max, 0)',
        },
      ],
      expect: { fails: [OVER] },
    },
    {
      name: 'proof-1: a flat indicator transitions its value under reduced motion',
      group: 'doubted',
      edits: [
        {
          file: CSS,
          text: '  .indicator,\n  :host(:state(wavy)) .indicator {\n    transition: none;',
          replacement:
            '  :host(:state(wavy)) .indicator {\n    transition: none;',
        },
      ],
      expect: { fails: [FLAT_INSTANT] },
    },
    {
      name: 'proof-3: the wavy stop indicator does not shrink',
      group: 'doubted',
      edits: [
        {
          file: CSS,
          text: ':host(:state(wavy)) .stop {',
          replacement: ':host(:state(wavy)) .no-stop {',
        },
      ],
      expect: { fails: [SHRINK] },
    },
    {
      name: 'proof-3: the stop indicator shrinks about its centre',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: 'transform-origin: right;',
          replacement: '',
        },
      ],
      expect: { fails: [SHRINK] },
    },
  ],
};

export default file;
