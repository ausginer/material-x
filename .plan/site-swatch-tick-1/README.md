# The tick on the chosen seed in every state

The repair of #1057 r1, on `repo/site-swatch-tick-1`.

**What changed:** the state layer of a seed swatch (`packages/site/src/picker/controls.styles.css`) is black in both schemes, at the opacities that it had. It had the scheme's `on-surface` colour, which is light in the dark scheme. This is the finding's recommendation: neither the seed nor the white tick changes with the scheme, and black raises the tick's contrast with every seed. At rest the layer is transparent, so nothing changes there.

## Contrast of the tick

The readings are the same in the light and the dark scheme, in Home's bar and in the popover, and with forced colours on and off. The probe is [`contrast.ts`](probes/contrast.ts.txt), and its whole output is in [`readings.txt`](checks/readings.txt).

| Seed   | At rest | Under the pointer | Pressed | Keyboard focus |
| ------ | ------- | ----------------- | ------- | -------------- |
| Green  | 3.20    | 3.74              | 3.93    | 3.93           |
| Blue   | 4.50    | 5.19              | 5.38    | 5.38           |
| Coral  | 3.46    | 4.02              | 4.22    | 4.22           |
| Violet | 4.58    | 5.28              | 5.49    | 5.49           |

These are Chromium 158's. Firefox 159 and WebKit 27.2 round the layer differently and give at most 0.07 more.

## Rows and mutations

The rows named _#1057_ in `packages/site/tests/rows/picker.node.test.ts` read the drawn pixels of the tick's box for each seed in each state: one row for each scheme, place and forced-colours mode. There are 8 in Chromium and in Firefox, and 4 in WebKit, where Playwright doesn't emulate forced colours. The output is in [`mutations.txt`](checks/mutations.txt).

| Mutation | Rows that fail |
| --- | --- |
| the layer in `on-surface`, as before the repair | the dark scheme's, in both places, on the green seed alone in its three states: 4 in Chromium, and 2 in Firefox and in WebKit |
| no state layer | every row, for each seed in the three states |

In Firefox, the dark scheme's rows with forced colours on pass without the repair, because its page is then light, as the finding says of the engines.

**The built site has the styles twice:** in Home's style sheet, and as text in the picker's module, which adds them when it loads. A mutation of the built files must change both.

## Not read

- Windows' own contrast themes, and real Safari.
