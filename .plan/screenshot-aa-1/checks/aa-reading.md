# Antialiased-pixel reading on GitHub's runner

`repo:RD-89` property 1. Run [46697884084](https://github.com/ausginer/material-x/actions/runs/46697884084), on 2026-12-01, by the scratch workflow `screenshot-aa-reading.yml` at `f98833fca`. That commit is the unit's input commit `6360998dc` plus the scratch workflow and a scratch hook in `.scripts/vitest-config.ts` that reads `includeAA` from `MX_VISUAL_INCLUDE_AA`, at `repo:RD-23`'s threshold, 0.01.

**Method.** Twelve jobs on `ubuntu-24.04` in `RD-9`'s environment, with the system packages through `.github/actions/browser` (`RD-21`). Each ran `just test --project visual/material-x` with `MX_TEST_VISUAL=1`, with the reporters `default` and `json`.

- Jobs `a` to `h` count antialiased pixels, with no mutation.
- Jobs `outline-*` first add `'outline.color': 'md.sys.color.primary'` to the outlined button's `specialTokens` (`packages/material-x/src/button/styles/outlined/tokens.ts`), so the resting outlined button's `--_outline-color` changes from `outline-variant`, `#c2cab2`, to `primary`, `#3e6700`.
- Jobs `divider-*` first append `{ color: 'md.sys.color.primary' }` to `md.comp.divider` (`packages/material-x/src/divider/styles/default/tokens.ts`), so `--_color` changes from `#c2cab2` to `#3e6700`. `-aa` counts antialiased pixels, and `-no-aa` excludes them.

Each cell is the row's result, and for a failure, the mismatched-pixel count from the comparator's message. The tables were generated from the jobs' JSON reports by [`probes/tables.ts`](../probes/tables.ts). The failing jobs' diff images were read from the run's artifacts, which GitHub keeps for 90 days.

## Results

### Runners

| Job | Mutation | includeAA | Image | Processor | Commit |
| --- | --- | --- | --- | --- | --- |
| a | none | 1 | ubuntu24 20261122.23.1 | Intel(R) Xeon(R) 6975P-C | f98833fca |
| b | none | 1 | ubuntu24 20261122.23.1 | AMD EPYC 7763 64-Core Processor | f98833fca |
| c | none | 1 | ubuntu24 20261122.23.1 | AMD EPYC 9V74 80-Core Processor | f98833fca |
| d | none | 1 | ubuntu24 20261122.23.1 | Intel(R) Xeon(R) 6975P-C | f98833fca |
| divider-aa | divider | 1 | ubuntu24 20261122.23.1 | Intel(R) Xeon(R) 6975P-C | f98833fca |
| divider-no-aa | divider | 0 | ubuntu24 20261122.23.1 | Intel(R) Xeon(R) 6973P-C | f98833fca |
| e | none | 1 | ubuntu24 20261122.23.1 | AMD EPYC 7763 64-Core Processor | f98833fca |
| f | none | 1 | ubuntu24 20261122.23.1 | AMD EPYC 7763 64-Core Processor | f98833fca |
| g | none | 1 | ubuntu24 20261122.23.1 | AMD EPYC 9V74 80-Core Processor | f98833fca |
| h | none | 1 | ubuntu24 20261122.23.1 | INTEL(R) XEON(R) PLATINUM 8573C | f98833fca |
| outline-aa | outline | 1 | ubuntu24 20261122.23.1 | AMD EPYC 9V74 80-Core Processor | f98833fca |
| outline-no-aa | outline | 0 | ubuntu24 20261122.23.1 | AMD EPYC 9V74 80-Core Processor | f98833fca |

### Unmutated jobs, antialiased pixels counted

| Row | a | b | c | d | e | f | g | h |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| button-group: should match a connected group with a selected button | pass | pass | pass | pass | pass | pass | pass | pass |
| button-group: should match a disabled standard group | pass | pass | pass | pass | pass | pass | pass | pass |
| button-group: should match the connected size matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| button-group: should match the standard size matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| button: should match buttons composed with a leading icon | pass | pass | pass | pass | pass | pass | pass | pass |
| button: should match enabled and disabled buttons | pass | pass | pass | pass | pass | pass | pass | pass |
| button: should match the color variant matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| button: should match the hovered elevated button | pass | pass | pass | pass | pass | pass | pass | pass |
| button: should match the keyboard-focused button | pass | pass | pass | pass | pass | pass | pass | pass |
| button: should match the size and shape matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| button: should match the switch variant matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| card: should match the variant matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| checkbox: should match the disabled state matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| checkbox: should match the error state matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| checkbox: should match the hovered checkbox | pass | pass | pass | pass | pass | pass | pass | pass |
| checkbox: should match the keyboard-focused checkbox | pass | pass | pass | pass | pass | pass | pass | pass |
| checkbox: should match the selection state matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| divider: should match the insets, a vertical divider, a list and a card | pass | pass | pass | pass | pass | pass | pass | pass |
| loading-indicator: should match the seven rest shapes, uncontained and contained | pass | pass | pass | pass | pass | pass | pass | pass |
| radio: should match the disabled state matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| radio: should match the hovered radio | pass | pass | pass | pass | pass | pass | pass | pass |
| radio: should match the keyboard-focused radio | pass | pass | pass | pass | pass | pass | pass | pass |
| radio: should match the selection state matrix | pass | pass | pass | pass | pass | pass | pass | pass |
| select: should match the filled select empty, populated and with an error | pass | pass | pass | pass | pass | pass | pass | pass |
| select: should match the open filled menu with a selected, an active and a disabled option | pass | pass | pass | pass | pass | pass | pass | pass |
| select: should match the open outlined menu with a selected, an active and a disabled option | pass | pass | pass | pass | pass | pass | pass | pass |
| select: should match the outlined select empty, populated and with an error | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the disabled slider | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the held slider with its value indicator | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the keyboard-focused slider | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the large slider at three values | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the medium slider at three values | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the slider in RTL | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the sliders in forced colors | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the small slider at three values | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the xlarge slider at three values | pass | pass | pass | pass | pass | pass | pass | pass |
| slider: should match the xsmall slider at three values | pass | pass | pass | pass | pass | pass | pass | pass |
| top-app-bar: should match the bar at rest | pass | pass | pass | pass | pass | pass | pass | pass |
| top-app-bar: should match the scrolled bar | pass | pass | pass | pass | pass | pass | pass | pass |

### Mutated jobs

| Row | divider-aa | divider-no-aa | outline-aa | outline-no-aa |
| --- | --- | --- | --- | --- |
| button-group: should match a connected group with a selected button | pass | pass | pass | pass |
| button-group: should match a disabled standard group | pass | pass | pass | pass |
| button-group: should match the connected size matrix | pass | pass | pass | pass |
| button-group: should match the standard size matrix | pass | pass | pass | pass |
| button: should match buttons composed with a leading icon | pass | pass | FAIL 348 | FAIL 158 |
| button: should match enabled and disabled buttons | pass | pass | pass | pass |
| button: should match the color variant matrix | pass | pass | FAIL 292 | FAIL 102 |
| button: should match the hovered elevated button | pass | pass | pass | pass |
| button: should match the keyboard-focused button | pass | pass | pass | pass |
| button: should match the size and shape matrix | pass | pass | pass | pass |
| button: should match the switch variant matrix | pass | pass | FAIL 560 | FAIL 102 |
| card: should match the variant matrix | pass | pass | pass | pass |
| checkbox: should match the disabled state matrix | pass | pass | pass | pass |
| checkbox: should match the error state matrix | pass | pass | pass | pass |
| checkbox: should match the hovered checkbox | pass | pass | pass | pass |
| checkbox: should match the keyboard-focused checkbox | pass | pass | pass | pass |
| checkbox: should match the selection state matrix | pass | pass | pass | pass |
| divider: should match the insets, a vertical divider, a list and a card | FAIL 1886 | FAIL 1886 | pass | pass |
| loading-indicator: should match the seven rest shapes, uncontained and contained | pass | pass | pass | pass |
| radio: should match the disabled state matrix | pass | pass | pass | pass |
| radio: should match the hovered radio | pass | pass | pass | pass |
| radio: should match the keyboard-focused radio | pass | pass | pass | pass |
| radio: should match the selection state matrix | pass | pass | pass | pass |
| select: should match the filled select empty, populated and with an error | pass | pass | pass | pass |
| select: should match the open filled menu with a selected, an active and a disabled option | pass | pass | pass | pass |
| select: should match the open outlined menu with a selected, an active and a disabled option | pass | pass | pass | pass |
| select: should match the outlined select empty, populated and with an error | pass | pass | pass | pass |
| slider: should match the disabled slider | pass | pass | pass | pass |
| slider: should match the held slider with its value indicator | pass | pass | pass | pass |
| slider: should match the keyboard-focused slider | pass | pass | pass | pass |
| slider: should match the large slider at three values | pass | pass | pass | pass |
| slider: should match the medium slider at three values | pass | pass | pass | pass |
| slider: should match the slider in RTL | pass | pass | pass | pass |
| slider: should match the sliders in forced colors | pass | pass | pass | pass |
| slider: should match the small slider at three values | pass | pass | pass | pass |
| slider: should match the xlarge slider at three values | pass | pass | pass | pass |
| slider: should match the xsmall slider at three values | pass | pass | pass | pass |
| top-app-bar: should match the bar at rest | pass | pass | pass | pass |
| top-app-bar: should match the scrolled bar | pass | pass | pass | pass |

### Agreement of the unmutated jobs

- Rows: 39. Unmutated jobs: 8.
- Rows with one result and one count in every unmutated job that fail (stale baselines): none.
- Rows whose result or count differs between unmutated jobs: none.
- The reading agrees.

## The diff images

Counted pixels are red in a diff image, and pixels classed as antialiased, which `includeAA: false` doesn't count, are yellow. Read by the implementer from the run's artifacts, by colour count and by eye.

- **The divider, both jobs:** 1,886 red pixels and no yellow ones. Every recoloured line is counted with antialiased pixels excluded too: the three horizontal dividers, the list's and the card's. Each is a 1px line on the fixtures' white surface, with the same colour on both sides. The lines that the fixture recolours through `--md-divider-color` don't change, and stay black in the diff.
- **The outlined button, _should match the color variant matrix_:** with antialiased pixels counted, 292 red. With them excluded, 102 red and 190 yellow, 292 in all. The 102 are the outline's straight top and bottom edges, a 1px line with the white surface outside and the button's white container inside. The 190 are the rounded ends' pixels, which the comparator classes as antialiased.
- **The outline's other two rows** fail the same way: _buttons composed with a leading icon_, 348 counted, or 158 red and 190 yellow; and _the switch variant matrix_, 560 counted, or 102 red and 458 yellow.

## The reading

- **Agreement (property 2): the reading agrees.** The eight unmutated jobs ran on two processor makers: Intel Xeon 6975P-C (`a`, `d`), Intel Xeon Platinum 8573C (`h`), AMD EPYC 7763 (`b`, `e`, `f`) and AMD EPYC 9V74 (`c`, `g`), all on image `ubuntu24 20261122.23.1`. Every one of the 39 rows passes in every job with antialiased pixels counted. No baseline is stale.
- **Property 3 doesn't hold.** With antialiased pixels counted, each mutation fails its row: the colour variant matrix with 292 pixels, and the divider's row with 1,886. But neither passes its row with antialiased pixels excluded: 102 and 1,886. So the reading doesn't show a case that the exclusion hides.
- **Why, from the diff images:** the comparator classes a straight 1px line as antialiased only when the areas on its two sides differ. A line with the same colour on both sides, as a divider and an outline on a white surface are, is counted with antialiased pixels excluded. The checked outlined switch's former ring lay between its `#2e3227` container and the white surface, so every one of its pixels is classed as antialiased ([`switch-ring.txt`](switch-ring.txt): 136 counted, or 0). RD-89's _Why_ says that every 1px border, outline, divider and ring in a visual row is such a line, and this reading contradicts that for lines between two areas of one colour.
- **Per RD-89 property 3, the unit stops here** and reports. The scratch workflow and hook stay on the branch until the architect rules.
