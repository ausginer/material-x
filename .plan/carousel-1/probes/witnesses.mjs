/**
 * The witnesses of rows C1 to C25 and C31 to C41 of the carousel's plan: each
 * mutation of the production source, applied alone, and the rows that then
 * fail. W1 to W6 are the items that a page's own element passes on, and their
 * reports. H-no-release is the mutation of that name in
 * `.plan/parent-child-1/parent-child-plan.md`. C36's serves C37 too. C38's can
 * pass by chance, so run it up to three times.
 *
 * node .plan/carousel-1/probes/witnesses.mjs [<id prefix>,…] [<engine>]
 *
 * It writes on the source of the tree that it is in, which must be committed,
 * and restores each file. A mutation runs in Chromium, but the three that
 * only Firefox or WebKit shows. An engine in the arguments replaces these.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const PACKAGE = resolve(import.meta.dirname, '../../../packages/material-x');
const REPORT = join(tmpdir(), 'carousel-witness-' + process.pid + '.json');
const SRC = 'src/carousel/';
const LAYOUT = 'tests/carousel/carousel-layout';
const FOCUS = 'tests/carousel/carousel-focus';
const PRESS = 'tests/carousel/carousel-press';
const MOTION = 'tests/carousel/carousel-rearrangement';
const STYLES = 'tests/carousel/carousel-styles';
const SPEC = 'tests/carousel/carousel.spec';

const PLACEMENT = 'createPlacement.ts';
const ARRANGE = 'hooks/useArrangement.ts';
const FOCUSING = 'hooks/useItemFocus.ts';
const ITEM_CSS = 'styles/item/main.styles.css';
/** The package's tests read the built core. */
const BUILT_SPRING = '../../../core/utils/spring.js';
const HOST_CSS = 'styles/default/main.styles.css';

/** [id, what fails, the row's name in a title, the suite, the edits, engine] */
const MUTATIONS = [
  [
    'C1',
    'the end keeps the first arrangement',
    LAYOUT,
    [
      [
        'Arrangement.ts',
        'Math.max(0, Math.min(stop - leadingCount, count - shownCount))',
        'Math.max(0, stop - leadingCount)',
      ],
    ],
  ],
  [
    'C2',
    'the width and the place use different timings',
    LAYOUT,
    [
      [
        PLACEMENT,
        '      insetInlineStart: start,\n      inlineSize: size,\n    };\n  });',
        "      insetInlineStart: start,\n    };\n  });\n  keyframes.push(...[...placeStops].filter(isStop).map((stop) => ({ offset: offsetOf(stop), inlineSize: createPlace(stop).size, easing: 'ease-in' })));\n  keyframes.sort((a, b) => a.offset! - b.offset!);",
      ],
    ],
  ],
  [
    'C3',
    'the arrangement counts places without items',
    LAYOUT,
    [['utils.ts', '!item.hidden && !hidden.has(item)', '!hidden.has(item)']],
  ],
  [
    'C4',
    'the cells and the padding have no size before the first arrangement',
    LAYOUT,
    [
      [HOST_CSS, 'var(--_cell-width, 100%)', 'var(--_cell-width)'],
      [HOST_CSS, 'var(--_end-space, 0px)', 'var(--_end-space)'],
    ],
    'firefox',
  ],
  [
    'C5',
    'the scroll position is kept in pixels',
    LAYOUT,
    [
      [
        ARRANGE,
        'restoreScroll();\n      position = Math.abs(host.scrollLeft);',
        'restoreScroll();\n      host.scrollLeft = position;\n      position = Math.abs(host.scrollLeft);',
      ],
    ],
  ],
  [
    'C6',
    'focus() alone brings the item into view',
    FOCUS,
    [[FOCUSING, 'if (stop === null) {', 'if (stop !== -1) {']],
  ],
  [
    'C7a',
    'the host has -1 beside interactive items',
    FOCUS,
    [[FOCUSING, "? null\n        : '0'", "? '-1'\n        : '0'"]],
  ],
  [
    'C7b',
    'the host has 0 beside interactive items',
    FOCUS,
    [[FOCUSING, "? null\n        : '0'", "? '0'\n        : '0'"]],
  ],
  [
    'C7c',
    'the component knows its own value by comparing it',
    FOCUS,
    [
      [
        FOCUSING,
        'claims.set({',
        "((next: Readonly<{ tabindex: string | null }>) => {\n      if (host.getAttribute('tabindex') === (next.tabindex === null ? '0' : null)) {\n        if (next.tabindex === null) {\n          host.removeAttribute('tabindex');\n        } else {\n          host.setAttribute('tabindex', next.tabindex);\n        }\n      }\n    })({",
      ],
    ],
  ],
  [
    'C8a',
    'the animation ignores the preference',
    LAYOUT,
    [[PLACEMENT, '* var(${MOTION}, 1)', '* 1', true]],
  ],
  [
    'C8b',
    'the places leave out the end space',
    LAYOUT,
    [
      [
        PLACEMENT,
        'offsetOf(stop) * arrangement.endSpace',
        'offsetOf(stop) * 0',
      ],
    ],
  ],
  [
    'C9',
    'the label leaves the tree when it fades',
    FOCUS,
    [
      [
        ITEM_CSS,
        '/*\n * Forced colors replace',
        '@container (inline-size < 70px) {\n  .label {\n    visibility: hidden;\n  }\n}\n\n/*\n * Forced colors replace',
      ],
    ],
  ],
  [
    'C10',
    'the cut has no room for the indicator',
    SPEC,
    [
      [
        HOST_CSS,
        '        16px - var(--_focus-indicator-thickness) -\n          var(--_focus-indicator-outline-offset)',
        '        16px',
      ],
    ],
  ],
  [
    'C11',
    'the box is placed inside its cell',
    LAYOUT,
    [[ITEM_CSS, '  position: static;\n', '  position: relative;\n']],
  ],
  [
    'C12',
    "far items stand at the carousel's edge",
    LAYOUT,
    [
      [
        PLACEMENT,
        /: \{\s*start: \(index - stop\) \* arrangement\.pitch,\s*width: arrangement\.largeWidth,?\s*\}/u,
        ': arrangement.placeAt(index, Math.min(Math.max(stop, from), to))',
      ],
    ],
  ],
  [
    'C13',
    "the arrangement doesn't run at its change",
    LAYOUT,
    [
      [
        'carousel.ts',
        '      largemaxwidth: () => {\n        arrangement.update();\n      },',
        '      largemaxwidth: () => {},',
      ],
    ],
  ],
  [
    'C14',
    "the carousel reads a private property that its host doesn't declare",
    'tests/private-properties',
    [[HOST_CSS, '    --_cell-width: initial;\n', '']],
  ],
  [
    'C15a',
    'the keyframes read the press value',
    PRESS,
    [
      [
        PLACEMENT,
        '      insetInlineStart: start,\n      inlineSize: size,\n    };\n  });',
        '      insetInlineStart: `calc(${start} - var(--_grow-start))`,\n      inlineSize: `calc(${size} + var(--_grow-start) + var(--_grow-end))`,\n    };\n  });',
      ],
      [ITEM_CSS, ' - var(--_grow-start)\n', '\n'],
      [ITEM_CSS, ' + var(--_grow-start) + var(--_grow-end)\n', '\n'],
    ],
    'firefox',
  ],
  [
    'C15b',
    "items without keyframes don't widen",
    PRESS,
    [
      [
        'CarouselItemCore.ts',
        'PINNED_STATE, !!placement)',
        'PINNED_STATE, !!placement?.timeline)',
      ],
    ],
  ],
  [
    'C16',
    'the content keeps the large width',
    PRESS,
    [
      [
        ITEM_CSS,
        'max(var(--_content-width, 100%), 100%)',
        'var(--_content-width, 100%)',
        true,
      ],
    ],
  ],
  [
    'C17',
    'the press value ignores the preference',
    PRESS,
    [
      [
        BUILT_SPRING,
        '(prefers-reduced-motion: reduce)',
        '(prefers-reduced-motion: none)',
      ],
    ],
  ],
  [
    'C18a',
    'the motion starts at the new places',
    MOTION,
    [['createRearrangement.ts', 'distance.set(1);', 'distance.set(0);']],
  ],
  [
    'C18b',
    'a second motion starts from rest',
    MOTION,
    [
      [
        'createRearrangement.ts',
        'startSpeed: shift.start * aSpeed + shift.startSpeed * bSpeed',
        'startSpeed: 0',
      ],
      [
        'createRearrangement.ts',
        'widthSpeed: shift.width * aSpeed + shift.widthSpeed * bSpeed',
        'widthSpeed: 0',
      ],
    ],
  ],
  [
    'C18c',
    'the cells move with the drawing',
    MOTION,
    [
      [
        ARRANGE,
        "slot.style.setProperty('--_cell-width', `${to.largeWidth}px`);",
        "setTimeout(() => slot.style.setProperty('--_cell-width', `${to.largeWidth}px`), from ? 200 : 0);",
      ],
    ],
  ],
  [
    'C19a',
    'every arrangement starts the springs',
    MOTION,
    [[ARRANGE, 'if (to.differsFrom(from)) {', 'if (to !== from) {']],
  ],
  [
    'C19b',
    'a change that replaces every item starts the springs',
    MOTION,
    [
      [
        'createRearrangement.ts',
        'if (next.size === 0) {',
        'if (next.size < 0) {',
      ],
    ],
  ],
  [
    'C20a',
    "a neighbor's spring starts apart from the rearrangement's",
    STYLES,
    [
      [
        ARRANGE,
        'rearrangement.move(change, moveOthers);',
        'moveOthers();\n        rearrangement.move(change, () => {});',
      ],
    ],
  ],
  [
    'C20b',
    'the springs start one after another',
    STYLES,
    [
      [
        BUILT_SPRING,
        'function startTogether(callback) {',
        'function startTogether(callback) {\n\tcallback();\n\treturn;',
      ],
    ],
  ],
  [
    'C20c',
    'getAnimations() is read',
    STYLES,
    [
      [
        ARRANGE,
        'const shifts = rearrangement.getShifts();',
        'slot.getAnimations();\n    const shifts = rearrangement.getShifts();',
      ],
    ],
  ],
  [
    'C20d',
    'the tab stop is chosen twice',
    STYLES,
    [
      [
        'carousel.ts',
        '      updateFocus();\n    });',
        '      updateFocus();\n      setTimeout(updateFocus);\n    });',
      ],
    ],
  ],
  [
    'C20e',
    'a change of the layout chooses the tab stop',
    STYLES,
    [
      [
        'carousel.ts',
        "        items.give({ fullScreen: newValue === 'full-screen' });\n        arrangement.update();",
        "        items.give({ fullScreen: newValue === 'full-screen' });\n        arrangement.update();\n        updateFocus();",
      ],
    ],
  ],
  [
    'C20f',
    'the neighbors are told of a returned press apart from the arrangement',
    STYLES,
    [
      [
        'carousel.ts',
        '          updateItems();\n        }\n      },',
        '          neighbors.update();\n          updateItems();\n        }\n      },',
      ],
    ],
  ],
  [
    'C21a',
    'the host has no snapping',
    LAYOUT,
    [
      [
        HOST_CSS,
        'scroll-snap-type: inline mandatory;',
        'scroll-snap-type: none;',
      ],
    ],
  ],
  [
    'C21b',
    "the page's own doesn't replace it",
    LAYOUT,
    [
      [
        HOST_CSS,
        'scroll-snap-type: none;',
        'scroll-snap-type: none !important;',
      ],
    ],
  ],
  [
    'C22a',
    "the arrangement's cells stay in uncontained",
    LAYOUT,
    [[HOST_CSS, '    display: flex;\n', '']],
  ],
  [
    'C22b',
    "the arrangement's axis stays in full-screen",
    FOCUS,
    [
      [
        FOCUSING,
        "host.layout === 'full-screen' ? 'vertical' : 'horizontal'",
        "'horizontal'",
      ],
    ],
  ],
  [
    'C23a',
    "the label's widths don't follow the arrangement",
    LAYOUT,
    [
      [
        PLACEMENT,
        /'--_label-hidden-width': .*\n/u,
        "'--_label-hidden-width': '0px',\n",
      ],
    ],
  ],
  [
    'C23b',
    "the cut doesn't follow the arrangement",
    LAYOUT,
    [[HOST_CSS, '  border-inline-width: var(--_cut);\n', '']],
  ],
  [
    'C24a',
    'the place goes when the animation starts',
    LAYOUT,
    [
      [
        'CarouselItemCore.ts',
        '      box.style.setProperty(name, value);\n    }\n',
        "      box.style.setProperty(name, value);\n    }\n    box.removeAttribute('style');\n",
      ],
    ],
  ],
  [
    'C24b',
    'the place keeps the first arrangement',
    LAYOUT,
    [
      [
        'CarouselItemCore.ts',
        "    box.removeAttribute('style');\n    animatePlace",
        "    const isPlaced = box.style.length > 0;\n    if (!placement) {\n      box.removeAttribute('style');\n    }\n    animatePlace",
      ],
      [
        'CarouselItemCore.ts',
        '      box.style.setProperty(name, value);',
        '      if (!isPlaced || !/^in/u.test(name)) {\n        box.style.setProperty(name, value);\n      }',
      ],
    ],
  ],
  [
    'C25',
    "the item doesn't connect the hook",
    'tests/core/utils/useFocusVisible',
    [
      [
        'CarouselInteractiveItemCore.ts',
        'useCarouselItemCore(host, template, { delegatesFocus: true })',
        'useCarouselItemCore(host, template)',
      ],
    ],
  ],
  [
    'C31a',
    'the keyframes of the placed box have the numbers of the motion',
    MOTION,
    [
      [
        PLACEMENT,
        '    keyframes,\n    shifts: shiftKeyframes,',
        '    keyframes: [...keyframes, ...(shiftKeyframes ?? [])].sort((a, b) => a.offset! - b.offset!),\n    shifts: undefined,',
      ],
    ],
    'webkit',
  ],
  [
    'C31b',
    "the items' part in the motion doesn't follow the scroll",
    MOTION,
    [[PLACEMENT, 'shifts: shiftKeyframes,', 'shifts: undefined,']],
  ],
  [
    'C36',
    'the shifts are registered as lengths',
    MOTION,
    [
      [
        'motion.runtime.ts',
        "initialValue: '0',",
        "initialValue: name.startsWith('--_shift') ? '0px' : '0',",
      ],
      [
        'motion.runtime.ts',
        "syntax: '<number>',",
        "syntax: name.startsWith('--_shift') ? '<length>' : '<number>',",
      ],
      [PLACEMENT, /\?\? 0\}`/gu, '?? 0}px`', true],
      [ITEM_CSS, /(--_shift-[a-z-]+: 0);/gu, '--_unused: 0;', true],
      [ITEM_CSS, /\) \*\n\s+1px/gu, ')', true],
    ],
    'firefox',
  ],
  [
    'C32',
    'the return of a held item is taken for a press alone',
    PRESS,
    [
      [
        'createPressedNeighbors.ts',
        'told.get(item) === !isPressed(item)',
        '(told.get(item) ?? false) !== isPressed(item)',
      ],
    ],
  ],
  [
    'C33',
    'the items have no scroll-snap-stop',
    LAYOUT,
    [[HOST_CSS, '  scroll-snap-stop: always;\n', '']],
  ],
  [
    'C34a',
    'the inline axis has no overscroll-behavior',
    LAYOUT,
    [[HOST_CSS, '  overscroll-behavior-inline: contain;\n', '']],
  ],
  [
    'C34b',
    'the block axis of full-screen has no overscroll-behavior',
    LAYOUT,
    [[HOST_CSS, '  overscroll-behavior-block: contain;\n', '']],
  ],
  [
    'C35',
    'the scroll to a focused item is smooth under reduced motion',
    FOCUS,
    [
      [
        FOCUSING,
        "isAtStop || REDUCED_MOTION.matches ? 'instant' : 'smooth'",
        "isAtStop ? 'instant' : 'smooth'",
      ],
    ],
  ],
  [
    'C38',
    "the scroll is smooth also when the page reads the carousel at the item's stop",
    FOCUS,
    [[FOCUSING, 'isAtStop || REDUCED_MOTION', 'REDUCED_MOTION']],
    'firefox',
  ],
  [
    'C39a',
    'the forced color of a disabled item is on its edge alone',
    SPEC,
    [[ITEM_CSS, '    color: GrayText;\n', '']],
  ],
  [
    'C39b',
    'only a button item has the forced color on its text',
    SPEC,
    [
      [
        ITEM_CSS,
        '    color: GrayText;\n    opacity: 1;\n\n    &::after {\n      border-color: GrayText;\n    }\n  }',
        '    opacity: 1;\n\n    &::after {\n      border-color: GrayText;\n    }\n  }\n\n  :host(:state(disabled)) button.host {\n    color: GrayText;\n  }',
      ],
    ],
  ],
  [
    'C39c',
    'only a link item has the forced color on its text',
    SPEC,
    [
      [
        ITEM_CSS,
        '    color: GrayText;\n    opacity: 1;\n\n    &::after {\n      border-color: GrayText;\n    }\n  }',
        '    opacity: 1;\n\n    &::after {\n      border-color: GrayText;\n    }\n  }\n\n  :host(:state(disabled)) a.host {\n    color: GrayText;\n  }',
      ],
    ],
  ],
  [
    'C40a',
    "the edge is a border of the item's box",
    SPEC,
    [
      [
        ITEM_CSS,
        "  .host::after {\n    content: '';\n    position: absolute;\n    inset: 0;\n    border: 1px solid CanvasText;\n    border-radius: inherit;\n    pointer-events: none;\n  }",
        '  .host {\n    border: 1px solid CanvasText;\n  }',
      ],
      [
        ITEM_CSS,
        '    &::after {\n      border-color: GrayText;\n    }\n',
        '    border-color: GrayText;\n',
      ],
    ],
  ],
  [
    'C40b',
    "the edge is an outline inside the item's box",
    SPEC,
    [
      [
        ITEM_CSS,
        "  .host::after {\n    content: '';\n    position: absolute;\n    inset: 0;\n    border: 1px solid CanvasText;\n    border-radius: inherit;\n    pointer-events: none;\n  }",
        '  .host:not(:focus-visible) {\n    outline: 1px solid CanvasText;\n    outline-offset: -1px;\n  }',
      ],
      [
        ITEM_CSS,
        '    &::after {\n      border-color: GrayText;\n    }\n',
        '    outline-color: GrayText;\n',
      ],
    ],
  ],
  [
    'C41a',
    'the number of large items comes from the limit alone',
    LAYOUT,
    [['Arrangement.ts', '    largeCount > 1 &&\n', '    largeCount < 1 &&\n']],
  ],
  [
    'C41b',
    'the number of large items comes from a comparison of the rounded widths',
    LAYOUT,
    [
      [
        'Arrangement.ts',
        '(1 - mediumShare) * (getLargeWidth(largeCount) - small) <\n      1 + largeCount / remainderCount',
        'Math.floor(getLargeWidth(largeCount)) <=\n      (room - largeCount * Math.floor(getLargeWidth(largeCount)) - (largeCount + restCount - 1) * GAP - (isMultiBrowse ? small : 0)) / remainderCount',
      ],
    ],
  ],
  [
    'W1',
    'the items are the elements assigned to the slot itself',
    'tests/forwarded-children',
    [
      [
        '../core/utils/useChildren.ts',
        'assignedElements({ flatten: true })',
        'assignedElements()',
      ],
    ],
  ],
  [
    'W2',
    'a hidden slot of a wrapper is not followed',
    'tests/forwarded-children',
    [['carousel.ts', '    followForwardedSlots(slot, updateItems);\n', '']],
  ],
  [
    'W3',
    'the items of a hidden slot of a wrapper have places',
    'tests/forwarded-children',
    [['utils.ts', '!item.hidden && !hidden.has(item)', '!item.hidden']],
  ],
  [
    'W4',
    'a report of hidden or disabled moves no tab stop',
    'tests/roving-children',
    [
      [
        'carousel.ts',
        'if (!neighbors.followPress(item)) {\n          updateItems();\n        }',
        'neighbors.followPress(item);',
      ],
    ],
  ],
  [
    'W5',
    'a hidden slot hides only what is assigned to it itself',
    'tests/forwarded-children',
    [
      [
        'utils.ts',
        'forwarded.assignedElements({ flatten: true })',
        'forwarded.assignedElements()',
      ],
    ],
  ],
  [
    'W6',
    'the neighbors of a pressed item are counted with the items of a hidden slot',
    'tests/forwarded-children',
    [
      [
        'createPressedNeighbors.ts',
        'const shown = getShown(items, slot);',
        'const shown = items.get().filter((item) => !item.hidden);',
      ],
    ],
  ],
  [
    'H-no-release',
    "a join doesn't run the release of the parent that holds the child",
    'tests/parent-child-sequences',
    [['../core/utils/Holder.ts', '    held?.();\n', '']],
  ],
];

const chosen = (process.argv[2] ?? '').split(',');
const chosenEngine = process.argv[3];

for (const [id, what, suite, edits, ownEngine = 'chromium'] of MUTATIONS) {
  const engine = chosenEngine ?? ownEngine;

  if (!chosen.some((prefix) => id.startsWith(prefix))) {
    continue;
  }

  const saved = new Map();

  try {
    for (const [name, from, to, isEvery] of edits) {
      const path = resolve(PACKAGE, SRC, name);
      const text = readFileSync(path, 'utf8');

      if (!saved.has(path)) {
        saved.set(path, text);
      }

      const next = isEvery
        ? text.replaceAll(from, () => to)
        : text.replace(from, () => to);

      if (next === text) {
        throw new Error(id + ': ' + name + ' has no ' + from);
      }

      writeFileSync(path, next);
    }

    rmSync(REPORT, { force: true });
    spawnSync(
      'aube',
      [
        'exec',
        'vitest',
        'run',
        '-c',
        'vitest.config.ts',
        '--project',
        suite === SPEC ? 'spec*' : 'browser*',
        '--reporter=json',
        '--outputFile=' + REPORT,
        suite,
      ],
      {
        cwd: PACKAGE,
        env: { ...process.env, MX_TEST_ENGINES: engine },
        stdio: 'ignore',
      },
    );

    const results = JSON.parse(
      readFileSync(REPORT, 'utf8'),
    ).testResults.flatMap(({ assertionResults }) => assertionResults);
    const failed = results.filter(({ status }) => status === 'failed');
    console.log(
      id +
        ' ' +
        engine +
        ': ' +
        what +
        '\n  ' +
        failed.length +
        ' of ' +
        results.length +
        ' rows of ' +
        suite +
        ' fail',
    );

    for (const { fullName, failureMessages } of failed.slice(0, 4)) {
      console.log(
        '  - ' +
          fullName.slice(0, 150) +
          '\n    ' +
          failureMessages[0].split('\n')[0].slice(0, 160),
      );
    }
  } catch (error) {
    console.log(
      id +
        ' ' +
        engine +
        ': NOT RUN, ' +
        String(error).split('\n')[0].slice(0, 300),
    );
  } finally {
    for (const [path, text] of saved) {
      writeFileSync(path, text);
    }
  }
}

rmSync(REPORT, { force: true });
