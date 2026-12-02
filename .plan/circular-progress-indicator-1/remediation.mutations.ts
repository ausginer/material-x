/**
 * The witnesses of the feature proof's remediation (#430 proof-1, proof-2 and
 * proof-4): each puts back what a finding read, and the rows that see it fail
 * in the engines where it showed. Run with `@ydinjs/mutator` in the three
 * engines.
 */
import type { MutationFile, Selector } from '@ydinjs/mutator';

const DIR = 'packages/material-x/src/progress-indicator';
const ELEMENT = `${DIR}/circular-progress-indicator.ts`;
const TEMPLATE = `${DIR}/circular-progress-indicator.tpl.html`;
const STYLES = `${DIR}/styles/circular/main.css.ts`;

const TESTS = 'packages/material-x/tests/progress-indicator';
const BEHAVIOUR = `${TESTS}/circular-progress-indicator.browser.test.ts`;
const SPEC = `${TESTS}/circular-progress-indicator.spec.browser.test.ts`;

const behaviour = (row: string): Selector => ({ file: BEHAVIOUR, row });
const spec = (row: string): Selector => ({ file: SPEC, row });

/** The ring and the wave as the template carries them: 126 lines. */
const RING =
  'M24 2l1.1 .03 1.09 .08 1.09 .14 1.08 .19 1.07 .24 1.05 .3 1.04 .35 1.03 .4 1 .45 .97 .5 .95 .55 .92 .59 .89 .64 .86 .69 .82 .72 .79 .77 .75 .8 .7 .84 .66 .88 .62 .9 .57 .94 .53 .96 .47 .99 .43 1.01 .37 1.03 .33 1.05 .27 1.06 .22 1.08 .16 1.08 .11 1.1 .05 1.09 0 1.1 -.05 1.09 -.11 1.1 -.16 1.08 -.22 1.08 -.27 1.06 -.33 1.05 -.37 1.03 -.43 1.01 -.47 .99 -.53 .96 -.57 .94 -.62 .9 -.66 .88 -.7 .84 -.75 .8 -.79 .77 -.82 .72 -.86 .69 -.89 .64 -.92 .59 -.95 .55 -.97 .5 -1 .45 -1.03 .4 -1.04 .35 -1.05 .3 -1.07 .24 -1.08 .19 -1.09 .14 -1.09 .08 -1.1 .03 -1.1 -.03 -1.09 -.08 -1.09 -.14 -1.08 -.19 -1.07 -.24 -1.05 -.3 -1.04 -.35 -1.03 -.4 -1 -.45 -.97 -.5 -.95 -.55 -.92 -.59 -.89 -.64 -.86 -.69 -.82 -.72 -.79 -.77 -.75 -.8 -.7 -.84 -.66 -.88 -.62 -.9 -.57 -.94 -.53 -.96 -.47 -.99 -.43 -1.01 -.37 -1.03 -.33 -1.05 -.27 -1.06 -.22 -1.08 -.16 -1.08 -.11 -1.1 -.05 -1.09 0 -1.1 .05 -1.09 .11 -1.1 .16 -1.08 .22 -1.08 .27 -1.06 .33 -1.05 .37 -1.03 .43 -1.01 .47 -.99 .53 -.96 .57 -.94 .62 -.9 .66 -.88 .7 -.84 .75 -.8 .79 -.77 .82 -.72 .86 -.69 .89 -.64 .92 -.59 .95 -.55 .97 -.5 1 -.45 1.03 -.4 1.04 -.35 1.05 -.3 1.07 -.24 1.08 -.19 1.09 -.14 1.09 -.08z';
const WAVE =
  'M24 2l1.09 .19 1.04 .52 .96 .77 .88 .87 .82 .85 .8 .68 .84 .45 .93 .2 1.06 -.01 1.17 -.12 1.23 -.11 1.23 .03 1.14 .27 .95 .56 .72 .84 .46 1.07 .24 1.21 .11 1.23 .08 1.17 .18 1.04 .35 .89 .59 .75 .82 .67 .97 .66 1.02 .71 .92 .81 .69 .94 .38 1.04 0 1.1 -.33 1.12 -.59 1.08 -.71 1.02 -.69 .95 -.54 .91 -.3 .9 -.03 .96 .2 1.03 .32 1.13 .32 1.2 .18 1.22 -.06 1.16 -.39 1.04 -.7 .85 -.98 .64 -1.14 .45 -1.2 .32 -1.14 .29 -.99 .35 -.82 .5 -.63 .71 -.52 .92 -.48 1.07 -.52 1.13 -.65 1.05 -.8 .85 -.96 .54 -1.08 .2 -1.16 -.13 -1.17 -.4 -1.12 -.52 -1.06 -.51 -.98 -.38 -.95 -.13 -.95 .13 -.98 .38 -1.06 .51 -1.12 .52 -1.17 .4 -1.16 .13 -1.08 -.2 -.96 -.54 -.8 -.85 -.65 -1.05 -.52 -1.13 -.48 -1.07 -.52 -.92 -.63 -.71 -.82 -.5 -.99 -.35 -1.14 -.29 -1.2 -.32 -1.14 -.45 -.98 -.64 -.7 -.85 -.39 -1.04 -.06 -1.16 .18 -1.22 .32 -1.2 .32 -1.13 .2 -1.03 -.03 -.96 -.3 -.9 -.54 -.91 -.69 -.95 -.71 -1.02 -.59 -1.08 -.33 -1.12 0 -1.1 .38 -1.04 .69 -.94 .92 -.81 1.02 -.71 .97 -.66 .82 -.67 .59 -.75 .35 -.89 .18 -1.04 .08 -1.17 .11 -1.23 .24 -1.21 .46 -1.07 .72 -.84 .95 -.56 1.14 -.27 1.23 -.03 1.23 .11 1.17 .12 1.06 .01 .93 -.2 .84 -.45 .8 -.68 .82 -.85 .88 -.87 .96 -.77 1.04 -.52z';

/** The ring and the wave as 27 cubics, as the template carried them. */
const CUBIC_RING =
  'M24 2C25.71 2 27.41 2.2 29.07 2.59C30.73 2.99 32.35 3.57 33.87 4.34C35.4 5.11 36.83 6.05 38.14 7.15C39.45 8.24 40.63 9.49 41.65 10.86C42.67 12.23 43.52 13.72 44.2 15.29C44.88 16.85 45.37 18.5 45.67 20.18C45.96 21.86 46.06 23.58 45.96 25.28C45.86 26.98 45.57 28.67 45.08 30.31C44.59 31.94 43.91 33.52 43.05 35C42.2 36.48 41.17 37.86 40 39.1C38.83 40.34 37.51 41.44 36.09 42.38C34.66 43.32 33.13 44.09 31.52 44.67C29.92 45.26 28.25 45.65 26.55 45.85C24.86 46.05 23.14 46.05 21.45 45.85C19.75 45.65 18.08 45.26 16.48 44.67C14.87 44.09 13.34 43.32 11.91 42.38C10.49 41.44 9.17 40.34 8 39.1C6.83 37.86 5.8 36.48 4.95 35C4.09 33.52 3.41 31.94 2.92 30.31C2.43 28.67 2.14 26.98 2.04 25.28C1.94 23.58 2.04 21.86 2.33 20.18C2.63 18.5 3.12 16.85 3.8 15.29C4.48 13.72 5.33 12.23 6.35 10.86C7.37 9.49 8.55 8.24 9.86 7.15C11.17 6.05 12.6 5.11 14.13 4.34C15.65 3.57 17.27 2.99 18.93 2.59C20.59 2.2 22.29 2 24 2Z';
const CUBIC_WAVE =
  'M24 2C25.88 2 27.14 3.51 28.52 4.93C29.94 6.39 30.77 6.69 32.8 6.48C34.77 6.28 36.7 5.94 38.14 7.15C39.58 8.35 39.58 10.32 39.72 12.3C39.87 14.33 40.31 15.09 42 16.24C43.64 17.35 45.34 18.33 45.67 20.18C45.99 22.03 44.73 23.53 43.57 25.14C42.38 26.79 42.22 27.66 42.78 29.62C43.32 31.53 43.99 33.37 43.05 35C42.11 36.63 40.18 36.96 38.26 37.45C36.28 37.95 35.61 38.52 34.77 40.38C33.96 42.18 33.29 44.03 31.52 44.67C29.76 45.32 28.06 44.33 26.28 43.47C24.44 42.58 23.56 42.58 21.72 43.47C19.94 44.33 18.24 45.32 16.48 44.67C14.71 44.03 14.04 42.18 13.23 40.38C12.39 38.52 11.72 37.95 9.74 37.45C7.82 36.96 5.89 36.63 4.95 35C4.01 33.37 4.68 31.53 5.22 29.62C5.78 27.66 5.62 26.79 4.43 25.14C3.27 23.53 2.01 22.03 2.33 20.18C2.66 18.33 4.36 17.35 6 16.24C7.69 15.09 8.13 14.33 8.28 12.3C8.42 10.32 8.42 8.35 9.86 7.15C11.3 5.94 13.23 6.28 15.2 6.48C17.23 6.69 18.06 6.39 19.48 4.93C20.86 3.51 22.12 2 24 2Z';

/** `retreat`'s rows whose time isn't on a keyframe of the head. */
const HEAD_ROWS = [
  "should draw retreat's arc at 250 ms",
  "should draw retreat's arc at 500 ms",
  "should draw retreat's arc at 1500 ms",
  "should draw retreat's arc at 4500 ms",
  'should draw the arc at the rotation alone at 500 ms',
  'should draw the arc at the rotation alone at 1500 ms',
  'should draw the arc at the rotation alone at 4000 ms',
].map(behaviour);

const UPGRADE = 'the first drawing of an upgraded indicator';

const file: MutationFile = {
  runs: [
    {
      dir: 'packages/material-x',
      tests: [
        'tests/progress-indicator/circular-progress-indicator.browser.test.ts',
        'tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts',
      ],
    },
  ],
  engines: ['chromium', 'firefox', 'webkit'],
  mutations: [
    {
      name: "proof-1: the head's keyframes give var()",
      group: 'engine',
      edits: [
        {
          file: STYLES,
          text: '{--_progress-indicator-arc-head:${HEAD[0]}}50%{--_progress-indicator-arc-head:${HEAD[1]}}',
          replacement:
            '{--_progress-indicator-arc-head:var(--_head-start,${HEAD[0]})}50%{--_progress-indicator-arc-head:var(--_head-end,${HEAD[1]})}',
        },
      ],
      expect: {
        survives:
          'Chromium and WebKit interpolate a registered number between keyframes that give it a var().',
      },
      byEngine: {
        firefox: {
          expect: { fails: HEAD_ROWS },
          reason:
            'Firefox animates a registered number discretely between keyframes that give it a var().',
        },
      },
    },
    {
      name: 'proof-2: the path takes the shape only while disconnected',
      group: 'engine',
      edits: [
        {
          file: ELEMENT,
          text: 'if (!connected) {',
          replacement: 'if (!this.isConnected) {',
        },
      ],
      expect: { fails: [behaviour(UPGRADE)] },
      byEngine: {
        webkit: {
          expect: {
            fails: [behaviour('indicator parsed before its module loads')],
          },
          reason:
            'In WebKit, an indicator inserted as HTML keeps its wave without the repair, as the review read; one parsed in a page loses it.',
        },
      },
    },
    {
      name: 'proof-4: the ring and the wave as cubics',
      group: 'engine',
      edits: [
        {
          file: TEMPLATE,
          text: `class="arc"\n      pathLength="100"\n      d="${RING}"`,
          replacement: `class="arc"\n      pathLength="100"\n      d="${CUBIC_RING}"`,
        },
        {
          file: TEMPLATE,
          text: `to="${WAVE}"`,
          replacement: `to="${CUBIC_WAVE}"`,
        },
        {
          file: TEMPLATE,
          text: `keySplines="0.3 0 0.8 0.15"\n        to="${RING}"`,
          replacement: `keySplines="0.3 0 0.8 0.15"\n        to="${CUBIC_RING}"`,
        },
      ],
      expect: {
        fails: [spec("wavy arc's ends at a size that the page sets")],
      },
      byEngine: {
        firefox: {
          expect: {
            fails: [
              spec('drawn sizes when wavy should leave the tokenized gap'),
              spec(
                "wavy arc's ends at the tokenized size should end the arc on the trough",
              ),
            ],
          },
          reason:
            'Firefox walks the dash past its share at the tokenized size, and measures pathLength as it walks at 480px.',
        },
        webkit: {
          expect: {
            fails: [
              spec('drawn sizes when wavy should leave the tokenized gap'),
              spec(
                "wavy arc's ends at the tokenized size should end the arc on the trough",
              ),
            ],
          },
          reason:
            'WebKit walks the dash past its share at the tokenized size, and measures pathLength as it walks at 480px.',
        },
      },
    },
  ],
};

export default file;
