/**
 * The feature proof's mutations of `mx-linear-progress-indicator` (#410), run
 * with `@ydinjs/mutator` in Chromium, Firefox and WebKit. The first twelve are
 * the implementer's witnesses, as `checks/witnesses.txt` names them; the rest
 * are the reviewer's. A mutation predicted to survive asks whether a row sees
 * its mechanism, so _caught_ answers yes.
 */
import type { MutationFile, Selector } from '@ydinjs/mutator';

const DIR = 'packages/material-x/src/progress-indicator';
const CORE = `${DIR}/ProgressIndicatorCore.ts`;
const CSS = `${DIR}/styles/linear/main.styles.css`;
const RUNTIME = `${DIR}/progress-indicator.runtime.ts`;
const LINEAR_TOKENS = `${DIR}/styles/linear/tokens.ts`;
const TOKENS = `${DIR}/styles/default/tokens.ts`;

const TESTS = 'packages/material-x/tests/progress-indicator';
const BEHAVIOUR = `${TESTS}/linear-progress-indicator.browser.test.ts`;
const A11Y = `${TESTS}/linear-progress-indicator-a11y.browser.test.ts`;
const SPEC = `${TESTS}/linear-progress-indicator.spec.browser.test.ts`;

const behaviour = (row: string): Selector => ({ file: BEHAVIOUR, row });
const spec = (row: string): Selector => ({ file: SPEC, row });

const R401 = behaviour(
  'should run only the lines in an indeterminate indicator connected after reduced motion',
);
const INSTANT = behaviour('should change the value and the amplitude at once');
const WEBKIT_401 =
  "The #401 row is an expected fail in WebKit: it fails unmutated there, so it has no verdict and a mutation can't make it fail.";

const file: MutationFile = {
  runs: [
    {
      dir: 'packages/material-x',
      tests: [
        'tests/progress-indicator/linear-progress-indicator.browser.test.ts',
        'tests/progress-indicator/linear-progress-indicator-a11y.browser.test.ts',
        'tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts',
      ],
    },
  ],
  engines: ['chromium', 'firefox', 'webkit'],
  mutations: [
    // The implementer's witnesses.
    {
      name: 'LP-T1: the progress ignores max',
      group: 'mechanism',
      edits: [
        {
          file: CORE,
          text: 'Math.max(value / max, 0)',
          replacement: 'Math.max(value, 0)',
        },
      ],
      expect: {
        fails: [
          behaviour('should draw the clamped progress for a max of 2'),
          behaviour('should draw the clamped progress for a max of 200'),
        ],
      },
    },
    {
      name: 'LP-T2: linear timing',
      group: 'engine',
      edits: [
        {
          file: LINEAR_TOKENS,
          text: "'indeterminate.easing': 'md.sys.motion.easing.emphasized.accelerate',",
          replacement: "'indeterminate.easing': 'linear',",
        },
      ],
      expect: {
        fails: [
          behaviour("should draw Compose's lines at 250 ms"),
          behaviour("should draw Compose's lines at 650 ms"),
          behaviour("should draw Compose's lines at 900 ms"),
        ],
      },
    },
    {
      name: 'LP-T2: an 1800 ms cycle',
      group: 'engine',
      edits: [
        {
          file: LINEAR_TOKENS,
          text: "'indeterminate.duration': '1750ms',",
          replacement: "'indeterminate.duration': '1800ms',",
        },
      ],
      expect: {
        fails: [
          behaviour("should draw Compose's lines at 650 ms"),
          behaviour("should draw Compose's lines at 900 ms"),
          behaviour("should draw Compose's lines at 1000 ms"),
          behaviour("should draw Compose's lines at 1250 ms"),
          behaviour("should draw Compose's lines at 1500 ms"),
        ],
      },
    },
    {
      name: 'LP-T3: a 2000 ms travel',
      group: 'engine',
      edits: [
        {
          file: TOKENS,
          text: "'wave.travel.duration': '1000ms',",
          replacement: "'wave.travel.duration': '2000ms',",
        },
      ],
      expect: {
        fails: [
          behaviour('should draw the same wave after 1000 ms'),
          behaviour('should have moved the wave by 10px after 250 ms'),
          behaviour('should draw a 20px wave while indeterminate'),
        ],
      },
    },
    {
      name: 'LP-T4: standard for both changes of the amplitude',
      group: 'engine',
      edits: [
        {
          file: TOKENS,
          text: "'wave.amplitude.decrease.easing':\n    'md.sys.motion.easing.emphasized.accelerate',",
          replacement:
            "'wave.amplitude.decrease.easing': 'md.sys.motion.easing.standard',",
        },
      ],
      expect: {
        fails: [
          behaviour(
            'should flatten the wave on emphasized accelerate when the progress passes 0.95',
          ),
        ],
      },
    },
    {
      name: 'LP-T5: the travel left running',
      group: 'engine',
      edits: [
        {
          file: CSS,
          text: 'animation-play-state: paused;',
          replacement: '',
        },
      ],
      expect: {
        fails: [
          behaviour(
            'should run no animation in a wavy indicator after a change to 0.05',
          ),
          behaviour(
            'should run no animation in a wavy indicator after a change to 0.97',
          ),
        ],
      },
    },
    {
      name: 'LP-T6: no reduced-motion rule',
      group: 'engine',
      edits: [
        {
          file: CSS,
          text: '@media (prefers-reduced-motion: reduce)',
          replacement: '@media (max-width: 0px)',
        },
      ],
      expect: {
        fails: [
          INSTANT,
          behaviour('should not move the wave between 0 and 250 ms'),
          R401,
          behaviour(
            'should run no animation in a determinate indicator connected after reduced motion',
          ),
        ],
      },
      byEngine: {
        webkit: {
          expect: {
            fails: [
              INSTANT,
              behaviour('should not move the wave between 0 and 250 ms'),
              behaviour(
                'should run no animation in a determinate indicator connected after reduced motion',
              ),
            ],
          },
          reason: WEBKIT_401,
        },
      },
    },
    {
      name: 'LP-T7: no transition: none under reduced motion',
      group: 'engine',
      edits: [
        {
          file: CSS,
          text: '  .indicator,\n  :host(:state(wavy)) .indicator {\n    transition: none;\n  }\n',
          replacement: '',
        },
      ],
      expect: { fails: [INSTANT, R401] },
      byEngine: {
        webkit: { expect: { fails: [INSTANT] }, reason: WEBKIT_401 },
      },
    },
    {
      name: 'LP-T8: no mirroring',
      group: 'engine',
      edits: [{ file: CSS, text: 'scale: -1 1;', replacement: '' }],
      expect: {
        fails: [behaviour('should draw the line from the inline end')],
      },
    },
    {
      name: 'LP-T10: the wavy shape takes the flat spring',
      group: 'engine',
      edits: [
        {
          file: TOKENS,
          text: "'wavy.progress.duration': 'md.sys.motion.duration.long2',\n  'wavy.progress.easing': 'linear',",
          replacement:
            "'wavy.progress.duration': `${SPRING_DURATION}ms`,\n  'wavy.progress.easing': springEasing(),",
        },
      ],
      expect: {
        fails: [behaviour('should move a wavy line linearly over 500 ms')],
      },
    },
    {
      name: 'LP-T10: ease for both shapes',
      group: 'engine',
      edits: [
        {
          file: TOKENS,
          text: "'progress.easing': springEasing(),",
          replacement: "'progress.easing': 'ease',",
        },
        {
          file: TOKENS,
          text: "'wavy.progress.easing': 'linear',",
          replacement: "'wavy.progress.easing': 'ease',",
        },
      ],
      expect: {
        fails: [
          behaviour("should move a flat line on Compose's spring"),
          behaviour('should move a wavy line linearly over 500 ms'),
        ],
      },
    },
    {
      name: 'a11y: the value left set when value is removed',
      group: 'engine',
      edits: [
        {
          file: CORE,
          text: 'innards.ariaValueNow = indeterminate ? null : String(value);',
          replacement:
            'if (!indeterminate) innards.ariaValueNow = String(value);',
        },
      ],
      expect: {
        fails: [
          { file: A11Y, row: 'should have no value once the value is removed' },
        ],
      },
    },
    // The reviewer's.
    {
      name: 'the progress is not registered',
      group: 'engine',
      edits: [
        {
          file: RUNTIME,
          text: "'--_progress-indicator-progress',",
          replacement: '',
        },
      ],
      expect: {
        fails: [
          behaviour("should move a flat line on Compose's spring"),
          behaviour('should move a wavy line linearly over 500 ms'),
        ],
      },
    },
    {
      name: 'no first update in the constructor',
      group: 'engine',
      edits: [
        {
          file: CORE,
          text: '  update();\n\n  useAttributes',
          replacement: '  useAttributes',
        },
      ],
      expect: {
        fails: [
          behaviour('should match :state(indeterminate) while it has no value'),
          behaviour("should draw Compose's lines at 250 ms"),
        ],
      },
    },
    {
      name: 'LP-T9: the drawing is a tab stop',
      group: 'engine',
      edits: [
        {
          file: CORE,
          text: "querySelector<HTMLElement>('.indicator')!;",
          replacement:
            "querySelector<HTMLElement>('.indicator')!;\n  drawing.tabIndex = 0;",
        },
      ],
      expect: { fails: [behaviour('should not be a tab stop')] },
    },
    {
      name: 'LP-D6: no forced-colours rule',
      group: 'engine',
      edits: [
        {
          file: CSS,
          text: '@media (forced-colors: active)',
          replacement: '@media (max-width: 0px)',
        },
      ],
      expect: {
        fails: [spec('should draw in CanvasText and the track in GrayText')],
      },
      byEngine: {
        webkit: {
          expect: {
            survives:
              'Playwright emulates no forced colours in WebKit, and the rows are skipped there.',
          },
          reason: 'The forced-colours rows are skipped in WebKit.',
        },
      },
    },
    {
      name: 'a flat wave scales to 0',
      group: 'engine',
      edits: [{ file: CSS, text: '0.001', replacement: '0' }],
      expect: {
        fails: [
          behaviour('should draw a flat line at 0.05'),
          behaviour('should draw a flat line at 0.97'),
        ],
      },
    },
    {
      name: "the gap leaves out the caps' stroke",
      group: 'engine',
      edits: [
        {
          file: CSS,
          text: 'var(--_track-active-indicator-space) + var(--_active-indicator-thickness),',
          replacement: 'var(--_track-active-indicator-space),',
        },
      ],
      expect: {
        fails: [
          spec(
            'should leave the tokenized gap between the active indicator and the track',
          ),
        ],
      },
    },
    {
      name: 'the stop indicator is drawn while indeterminate',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: ':host(:state(indeterminate)) .stop {',
          replacement: ':host(:state(indeterminate)) .no-stop {',
        },
      ],
      expect: {
        fails: [
          behaviour("should draw Compose's lines at 0 ms"),
          behaviour("should draw Compose's lines at 250 ms"),
        ],
      },
    },
    {
      name: 'the progress is not clamped',
      group: 'doubted',
      edits: [
        {
          file: CORE,
          text: 'Math.min(Math.max(value / max, 0), 1)',
          replacement: 'value / max',
        },
      ],
      expect: {
        survives:
          "Doubted: the CSS clamps each drawn end, so LP-T1's clamp rows may not see the script's clamp.",
      },
    },
    {
      name: 'a flat indicator transitions its value under reduced motion',
      group: 'doubted',
      edits: [
        {
          file: CSS,
          text: '  .indicator,\n  :host(:state(wavy)) .indicator {\n    transition: none;',
          replacement:
            '  :host(:state(wavy)) .indicator {\n    transition: none;',
        },
      ],
      expect: {
        survives:
          "Doubted: LP-T6's instant-change row and LP-T7's rows draw wavy indicators only.",
      },
    },
    {
      name: 'the wavy stop indicator does not shrink',
      group: 'doubted',
      edits: [
        {
          file: CSS,
          text: ':host(:state(wavy)) .stop {',
          replacement: ':host(:state(wavy)) .no-stop {',
        },
      ],
      expect: {
        survives: 'Doubted: no row reads a wavy stop indicator near the end.',
      },
    },
  ],
};

export default file;
