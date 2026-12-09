# #646, reduced motion through the build's multiplier: recheck

**Files read at `e772be5bc`**, the head of `material-x/reduced-motion-1` and of #646, from `origin`, in slot h. Diff reviewed: `931f3e172..e772be5bc`, against the [feature proof](feature-proof-claude.md) at `931f3e172`. That feature proof is another reviewer's, and this recheck reads it as its input.

Written by the reviewer on 2026-12-08.

**Governing records:**

- #183 r1, decisions at `b9a35c253`. [`repo:RD-148`](../../decisions/RD-148.md) properties 2 to 4 were read again there for `reviewer-4` and `reviewer-5`.
- The implementer's [_Remediation of the feature proof_](../../reduced-motion-1/reduced-motion-report.md#remediation-of-the-feature-proof), with [`remediation-witnesses.sh`](../../reduced-motion-1/remediation-witnesses.sh) and its three `checks/remediation-*.txt`.

**Verdict: accepted at `e772be5bc`.** `reviewer-1` to `reviewer-5` are closed, and there is no new finding. No fix goes beyond `RD-148`. One observation goes to the architect, about a form that `RD-148` doesn't name ([below](#an-observation-for-the-architect)).

- **`verify` run [48171776931](https://github.com/ausginer/material-x/actions/runs/48171776931) passed on the head** ([CI](checks/recheck-ci.txt)).
  - `static`'s root format check is clean.
  - The `chromium`, `firefox` and `webkit` jobs each ran the sweep (64 rows), the select's rows (3) and the navigation's reduced-motion rows, and all passed. So the implementer's Chromium and WebKit runs are complete in the three engines.
  - The plugin's `motion.node.test.ts` passed its 24 rows in the `chromium` job.
- **No baselines proposal is owed,** as in the feature proof.

## Scope

- **Read:**
  - the diff to `tests/browser.ts`, `tests/reduced-motion.browser.test.ts`, `tests/select/select-motion.browser.test.ts`, `src/css/motion.ts` and `tests/motion.node.test.ts`;
  - the implementer's remediation section and transcripts;
  - `RD-148` properties 2 to 4 at `b9a35c253`;
  - `verify`'s jobs on the head.
- **Ran,** in slot h, one engine at a time with nothing else running ([transcript](checks/recheck-mutations.txt), [script](probes/recheck-mutate.py)):
  - the plugin's motion rows, at the head and with `motion.ts` as at `931f3e172` (OLDVISITOR);
  - the sweep and the select's rows unmutated in Chromium: 67 pass;
  - NOVISITOR, which leaves the visitor out of `transform`, in the three engines;
  - the select's rows in WebKit, 20 times;
  - my probe of the remediated visitor on nested and keyframe forms ([probe](probes/recheck-visitor-probe.ts.txt)).
- **Not repeated:** the feature proof's other mutations, because the remediation changes no source of material-x and none of their mechanisms.

## The findings

### `reviewer-1`, closed: the rows wait for the preference

- **`setReducedMotion`** in `tests/browser.ts` reads `matchMedia('(prefers-reduced-motion: reduce)')`, and when the setting changes, it waits for that query's `change` event after `emulateReducedMotion`. HTML fires the queries' `change` events in the order that the queries were created. So `useCore`'s listener of #401 has run by the time the event arrives, as the JSDoc says. When the setting is already in force, the function returns at once.
- **The select's rows and the sweep** use it in place of no wait or two frames. The select's `onTestFinished` waits for it too.
- **The WebKit claims are gone.** Neither file's header, nor any other comment in the two files or in `tests/browser.ts`, now says that WebKit keeps an animation's duration.
- **Runs.** The select's rows pass 20 of 20 in WebKit here and 24 of 24 in the implementer's record. They pass once each in CI's three engines. Before the remediation they failed 5 runs of 23.

### `reviewer-2`, closed: the checkbox is checked

- **`check()`** sets `checked` on the click's `change`, as a consumer of the controlled `mx-checkbox` does. The _"checks a checkbox"_ interaction uses it. The _"check of mx-checkbox"_ change unchecks a checked box by its property, finishes what that starts, then checks it the same way. The misleading comment is replaced.
- **Witness.** Under NOVISITOR, the four rows that `reviewer-2` named fail in Chromium, Firefox and WebKit:
  - _"should start no motion that takes time when it checks a checkbox"_;
  - _"should rest at once where its animations end when it checks a checkbox"_;
  - property 3's two checkbox rows.

  In the feature proof, the same mutation passed the three interaction rows in each engine.

### `reviewer-3`, closed

`checks/size-report.md` is formatted, and `static` passes.

### `reviewer-4`, closed: a nested block is multiplied or refused

- **The change.** The visitor rewrites a `nested-declarations` rule as it rewrites a style rule's block.
- **Rows.** Two new rows multiply a transition in `@media` and in `@starting-style` nested in a style rule. A third fails the build on a duration longhand in a nested block that names no properties. All three fail with OLDVISITOR.
- **My probe** adds forms that no row reads:
  - `@supports` and `@container` nested in a style rule are multiplied, and so is `@media` inside a nested style rule;
  - a colour transition and a fade animation in a nested block are left as they are.

### `reviewer-5`, closed: a keyframe's easing doesn't decide

- **The change.** `collect` drops a keyframe's `animation-*` declarations before it classes the animation.
- **Rows and probe.** One new row finds an opacity fade whose keyframe has `animation-timing-function` unmultiplied, and it fails with OLDVISITOR. My probe finds the same for `animation-composition`. A keyframe that sets `scale` with an easing is still multiplied. A keyframe that sets only its easing animates nothing, and it isn't multiplied.

## The implementer's reading of `RD-148`

**The reading holds, and no fix goes beyond the decision.**

- **Property 2 decides what is multiplied:** _"each `transition`, `transition-duration`, `transition-delay`, `animation`, `animation-duration` and `animation-delay` declaration"_ of _"every sheet that the package's build compiles"_. It names no nesting depth, so a declaration in a nested `@media` or `@starting-style` block is among them. Before the remediation it was skipped.
- **Property 2 decides how a segment is classed:** _"the one that the rule's declarations give it in their order"_. The remediation takes the nested block, a `CSSNestedDeclarations` rule, as the rule. A transition there names its own properties, and is classed by them.
- **Property 4 refuses a duration longhand in a block that names none.** It fails the build on _"a duration or delay longhand other than `0s` in a rule that doesn't name its properties or its animations"_. With the nested block as the rule, a block that sets only `transition-duration` is that case, even when its parent names `transition-property`. This is the strictest reading of the text, and it refuses a form rather than guessing its class. No sheet in the package has a nested transition or animation (the feature proof's scan), so the refusal costs nothing today.
- **Property 3 decides an animation's class:** _"every property that its `@keyframes` set"_. A keyframe's `animation-timing-function` or `animation-composition` sets the keyframe's easing or composition, not a property that the animation animates. So dropping `animation-*` before the class is decided is what property 3 says.

## An observation for the architect

**`RD-148` doesn't name a rule that sets `transition-property` and no time.** Property 4 refuses a time without names, but not names without a time. Such a rule takes its durations from another rule, so the class that the visitor gave those durations may not be the one that applies.

- `:host { transition: opacity 1s } :host(:hover) { transition-property: scale }` compiles unchanged. Under `:hover`, `scale` takes the unmultiplied `1s` under `reduce`.
- The same holds for a nested block, `:host { transition: opacity 1s; @media (…) { transition-property: scale } }` ([probe](checks/recheck-mutations.txt), _nestedPropertyOnly_ and _topLevelPropertyOnly_).

The feature proof read the top-level form (_propThenShorthandOtherRule_). It found one such rule in the package, `elevation.styles.css`'s `:host { transition-property: --_level }`, and judged it covered by the sweep's computed rows. The remediation keeps that behavior and extends the same reading to nested blocks. So it isn't a finding of this unit. Whether property 4 should also refuse a rule that names properties and sets no time is the architect's call.

## Limits

- One CI run in each engine. Locally, Firefox ran NOVISITOR only, and the unmutated Firefox pass is CI's.
- My visitor probe reads the forms listed in its transcript, not every at-rule that Lightning CSS may nest.
