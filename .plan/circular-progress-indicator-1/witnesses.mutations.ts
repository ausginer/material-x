/**
 * The witnesses of `mx-circular-progress-indicator`'s plan (#384), _Tests by
 * layer_: each removes a mechanism, and the rows that its witness names fail.
 * Run with `@ydinjs/mutator` in Chromium. The witness of the row after #401's
 * sequence runs in WebKit, the one engine whose sheet keeps the stale result.
 */
import type { MutationFile, Selector } from '@ydinjs/mutator';

const DIR = 'packages/material-x/src/progress-indicator';
const ELEMENT = `${DIR}/circular-progress-indicator.ts`;
const TEMPLATE = `${DIR}/circular-progress-indicator.tpl.html`;
const CORE = `${DIR}/ProgressIndicatorCore.ts`;
const CSS = `${DIR}/styles/circular/main.styles.css`;
const STYLES = `${DIR}/styles/circular/main.css.ts`;

const TESTS = 'packages/material-x/tests/progress-indicator';
const BEHAVIOUR = `${TESTS}/circular-progress-indicator.browser.test.ts`;
const A11Y = `${TESTS}/circular-progress-indicator-a11y.browser.test.ts`;

const behaviour = (row: string): Selector => ({ file: BEHAVIOUR, row });

/** The grown wave's path, which the template's grow `<animate>` ends on. */
const WAVE =
  'M24 2C25.88 2 27.14 3.51 28.52 4.93C29.94 6.39 30.77 6.69 32.8 6.48C34.77 6.28 36.7 5.94 38.14 7.15C39.58 8.35 39.58 10.32 39.72 12.3C39.87 14.33 40.31 15.09 42 16.24C43.64 17.35 45.34 18.33 45.67 20.18C45.99 22.03 44.73 23.53 43.57 25.14C42.38 26.79 42.22 27.66 42.78 29.62C43.32 31.53 43.99 33.37 43.05 35C42.11 36.63 40.18 36.96 38.26 37.45C36.28 37.95 35.61 38.52 34.77 40.38C33.96 42.18 33.29 44.03 31.52 44.67C29.76 45.32 28.06 44.33 26.28 43.47C24.44 42.58 23.56 42.58 21.72 43.47C19.94 44.33 18.24 45.32 16.48 44.67C14.71 44.03 14.04 42.18 13.23 40.38C12.39 38.52 11.72 37.95 9.74 37.45C7.82 36.96 5.89 36.63 4.95 35C4.01 33.37 4.68 31.53 5.22 29.62C5.78 27.66 5.62 26.79 4.43 25.14C3.27 23.53 2.01 22.03 2.33 20.18C2.66 18.33 4.36 17.35 6 16.24C7.69 15.09 8.13 14.33 8.28 12.3C8.42 10.32 8.42 8.35 9.86 7.15C11.3 5.94 13.23 6.28 15.2 6.48C17.23 6.69 18.06 6.39 19.48 4.93C20.86 3.51 22.12 2 24 2Z';

const REDUCED = "matchMedia('(prefers-reduced-motion: reduce)').matches";

const file: MutationFile = {
  runs: [
    {
      dir: 'packages/material-x',
      tests: [
        'tests/progress-indicator/circular-progress-indicator.browser.test.ts',
        'tests/progress-indicator/circular-progress-indicator-a11y.browser.test.ts',
      ],
    },
  ],
  engines: ['chromium'],
  mutations: [
    {
      name: 'CP-T1: the box ignores wavy',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: ':host(:state(wavy)) {\n  --_box',
          replacement: ':host(:state(no-wavy)) {\n  --_box',
        },
      ],
      expect: { fails: [behaviour('should be a wavy square of 48px')] },
    },
    {
      name: "CP-T2: spins of 300 ms linear, Compose's as it runs",
      group: 'mechanism',
      edits: [
        {
          file: STYLES,
          text: 'const SPIN_DURATION = 500;',
          replacement: 'const SPIN_DURATION = 300;',
        },
        {
          file: CSS,
          text: 'animation: spins var(--_indeterminate-duration) var(--_indeterminate-easing)',
          replacement: 'animation: spins var(--_indeterminate-duration) linear',
        },
      ],
      expect: { fails: [behaviour("should draw retreat's arc at 250 ms")] },
    },
    {
      name: 'CP-T2: the head on linear',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: 'arc-head var(--_indeterminate-duration) var(--_indeterminate-easing)',
          replacement: 'arc-head var(--_indeterminate-duration) linear',
        },
      ],
      expect: { fails: [behaviour("should draw retreat's arc at 1500 ms")] },
    },
    {
      name: 'CP-T3: a travel of 2000 ms',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: 'animation: phase var(--_wave-travel-duration) linear infinite;',
          replacement: 'animation: phase 2000ms linear infinite;',
        },
      ],
      expect: {
        fails: [
          behaviour(
            'should have turned the crests 10° counterclockwise after 250 ms',
          ),
        ],
      },
    },
    {
      name: "CP-T3: a travel without the dash's shift",
      group: 'mechanism',
      edits: [
        {
          file: STYLES,
          text: ';stroke-dashoffset:calc(var(--_progress-indicator-phase) * -100px / ${CRESTS})}',
          replacement: '}',
        },
      ],
      expect: {
        fails: [
          behaviour(
            'should keep the arc where the progress puts it after 250 ms',
          ),
        ],
      },
    },
    {
      name: 'CP-T4: one easing for both changes',
      group: 'mechanism',
      edits: [
        {
          file: TEMPLATE,
          text: 'keySplines="0.3 0 0.8 0.15"',
          replacement: 'keySplines="0.2 0 0 1"',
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
      name: 'CP-T4: a change back with a from',
      group: 'mechanism',
      edits: [
        {
          file: TEMPLATE,
          text: 'keySplines="0.3 0 0.8 0.15"',
          replacement: `keySplines="0.3 0 0.8 0.15" from="${WAVE}"`,
        },
      ],
      expect: {
        fails: [behaviour('should start a change back from the current wave')],
      },
    },
    {
      name: 'CP-T5: the travel left running in a flat wave',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: 'animation-play-state: paused;',
          replacement: 'animation-play-state: running;',
        },
      ],
      expect: {
        fails: [
          behaviour(
            'should run no animation in a wavy indicator after its change to 0.05',
          ),
          behaviour(
            'should run no animation in a wavy indicator after its change to 0.97',
          ),
        ],
      },
    },
    {
      name: 'CP-T5: a grow begun on the first drawing',
      group: 'mechanism',
      edits: [
        {
          file: ELEMENT,
          text: "arc.setAttribute('d', animate.getAttribute('to')!);",
          replacement: '',
        },
        {
          file: ELEMENT,
          text: `immediate || ${REDUCED}`,
          replacement: REDUCED,
        },
      ],
      expect: {
        fails: [
          behaviour(
            'should draw the whole wave of an indicator created at 0.5 in its first frame',
          ),
        ],
      },
    },
    {
      name: 'CP-T6: no media rule for reduced motion',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: '@media (prefers-reduced-motion: reduce) {',
          replacement:
            '@media (prefers-reduced-motion: reduce) and (width < 0px) {',
        },
      ],
      expect: {
        fails: [behaviour('should not move the wave between 0 and 250 ms')],
      },
    },
    {
      name: 'CP-T6: the spins kept under reduced motion',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: '  :host(:state(indeterminate)) g,\n  :host(:state(wavy)) .arc {\n    animation: none;',
          replacement: '  :host(:state(wavy)) .arc {\n    animation: none;',
        },
      ],
      expect: {
        fails: [
          behaviour('should draw the arc at the rotation alone at 500 ms'),
        ],
      },
    },
    {
      name: "CP-T6: the amplitude's change left at 500 ms under reduced motion",
      group: 'mechanism',
      edits: [
        {
          file: ELEMENT,
          text: `immediate || ${REDUCED}`,
          replacement: 'immediate',
        },
      ],
      expect: { fails: [behaviour('should change the wave at once')] },
    },
    {
      name: "CP-T6: the amplitude's duration read from the sheet",
      group: 'engine',
      engines: ['webkit'],
      edits: [
        {
          file: ELEMENT,
          text: REDUCED,
          replacement: "getComputedStyle(arc).animationName === 'none'",
        },
      ],
      expect: {
        fails: [
          behaviour(
            'should flatten the wave at once when an indicator first drawn indeterminate',
          ),
        ],
      },
    },
    {
      name: 'CP-T8: a mirroring rule',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: ':host(:state(wavy)) {\n  --_box: var(--_with-wave-size);\n}',
          replacement:
            ':host(:state(wavy)) {\n  --_box: var(--_with-wave-size);\n}\n\n:host(:dir(rtl)) .indicator {\n  scale: -1 1;\n}',
        },
      ],
      expect: {
        fails: [behaviour('should draw the arc from 12 to 3 o’clock at 0.25')],
      },
    },
    {
      name: "CP-T10: #383's 500 ms linear spec in the wavy shape",
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: ':host(:state(wavy)) .arc {\n  animation',
          replacement:
            ':host(:state(wavy)) .indicator {\n  transition: --_progress-indicator-progress 500ms linear;\n}\n\n:host(:state(wavy)) .arc {\n  animation',
        },
      ],
      expect: {
        fails: [behaviour("should move a wavy arc's head on Compose's spring")],
      },
    },
    {
      name: 'CP-T10: an ease transition',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: 'var(--_progress-duration)\n    var(--_progress-easing);',
          replacement: 'var(--_progress-duration)\n    ease;',
        },
      ],
      expect: {
        fails: [
          behaviour("should move a flat arc's head on Compose's spring"),
          behaviour("should move a wavy arc's head on Compose's spring"),
        ],
      },
    },
    {
      name: 'CP-T11: a transparent track',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: 'stroke: var(--md-progress-indicator-track-color, var(--_track-color));',
          replacement: 'stroke: transparent;',
        },
      ],
      expect: {
        fails: [
          behaviour(
            "should draw the wavy track a gap from each of the arc's ends",
          ),
        ],
      },
    },
    {
      name: 'a11y: a value left set after value is removed',
      group: 'mechanism',
      edits: [
        {
          file: CORE,
          text: 'innards.ariaValueNow = indeterminate ? null : String(value);',
          replacement:
            'if (!indeterminate) {\n      innards.ariaValueNow = String(value);\n    }',
        },
      ],
      expect: {
        fails: [
          { file: A11Y, row: 'should have no value once the value is removed' },
        ],
      },
    },
  ],
};

export default file;
