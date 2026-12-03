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
  'M24 2l1.09 .19 1.04 .52 .96 .77 .88 .87 .82 .85 .8 .68 .84 .45 .93 .2 1.06 -.01 1.17 -.12 1.23 -.11 1.23 .03 1.14 .27 .95 .56 .72 .84 .46 1.07 .24 1.21 .11 1.23 .08 1.17 .18 1.04 .35 .89 .59 .75 .82 .67 .97 .66 1.02 .71 .92 .81 .69 .94 .38 1.04 0 1.1 -.33 1.12 -.59 1.08 -.71 1.02 -.69 .95 -.54 .91 -.3 .9 -.03 .96 .2 1.03 .32 1.13 .32 1.2 .18 1.22 -.06 1.16 -.39 1.04 -.7 .85 -.98 .64 -1.14 .45 -1.2 .32 -1.14 .29 -.99 .35 -.82 .5 -.63 .71 -.52 .92 -.48 1.07 -.52 1.13 -.65 1.05 -.8 .85 -.96 .54 -1.08 .2 -1.16 -.13 -1.17 -.4 -1.12 -.52 -1.06 -.51 -.98 -.38 -.95 -.13 -.95 .13 -.98 .38 -1.06 .51 -1.12 .52 -1.17 .4 -1.16 .13 -1.08 -.2 -.96 -.54 -.8 -.85 -.65 -1.05 -.52 -1.13 -.48 -1.07 -.52 -.92 -.63 -.71 -.82 -.5 -.99 -.35 -1.14 -.29 -1.2 -.32 -1.14 -.45 -.98 -.64 -.7 -.85 -.39 -1.04 -.06 -1.16 .18 -1.22 .32 -1.2 .32 -1.13 .2 -1.03 -.03 -.96 -.3 -.9 -.54 -.91 -.69 -.95 -.71 -1.02 -.59 -1.08 -.33 -1.12 0 -1.1 .38 -1.04 .69 -.94 .92 -.81 1.02 -.71 .97 -.66 .82 -.67 .59 -.75 .35 -.89 .18 -1.04 .08 -1.17 .11 -1.23 .24 -1.21 .46 -1.07 .72 -.84 .95 -.56 1.14 -.27 1.23 -.03 1.23 .11 1.17 .12 1.06 .01 .93 -.2 .84 -.45 .8 -.68 .82 -.85 .88 -.87 .96 -.77 1.04 -.52z';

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
