# The evidence of #802

**Read 2026-12-19 by the architect,** for the registration of [#802](https://github.com/ausginer/material-x/issues/802), in slot `c` at `b0db6434a`. That commit's `packages/core`, `packages/material-x/src/button` and `packages/material-x/src/button-group` are those of `main` at `5c8e2e5b8`. The run used a build of `@ydinjs/core` and `@ydinjs/material-x` at that commit, in headless Chromium.

- **The probe:** [`probes/group-own-value-probe.mjs.txt`](probes/group-own-value-probe.mjs.txt). Mx Architect Explainer wrote it for the proposal that the owner approved on 2026-12-16. The architect added the reading of the host's custom states and made its paths relative to the repository root.
- **Its output:** [`checks/group-own-value-probe-output.txt`](checks/group-own-value-probe-output.txt).

**What it reads.** An `mx-button` in an `mx-button-group`, for every pair of the button's own `size` and the group's, and of its own `color` and the group's, with each side set or unset:

- For every pair of two different set values, the host has both values' custom states.
- Size: the larger size wins for every such pair. An `xsmall` button in a `large` group is 96 px high, and so is a `large` button in an `xsmall` group.
- Colour: where the two colours' styles set different properties, both apply. An `elevated` button in a `tonal` group has the tonal container and label colours with the elevated shadow. A `tonal` button in an `outlined` group has the tonal colours with the outlined border.
- Where one side is unset, or both sides are equal, the host has one state and looks like that value alone.

**Not read:** `shape`, whose one value, `square`, can't differ from another set value. `mx-connected-button-group`, and the button elements other than `mx-button`, which take the group's values through the same `useButtonBehavior`. A change of either side after the button has joined. Firefox and WebKit.
