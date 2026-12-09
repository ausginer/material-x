#### DRD-7 — A disposer receives the outcome

**Status:** active

**`drag.use` disposers receive the `Outcome`, or `null` on destruction. A late `use`, on an operation or a controller, runs at once.**

Rollback had to live in `use` because `end` doesn't run on destruction, and `use` couldn't see the outcome, so the canvas example needed a flag set in `settle`. With the argument, one disposer states the rollback. **This answers open question 5: destruction with no `end` stays,** and the cost it showed is removed.

**Partly superseded 2026-12-09 by `DRD-79`:** a disposer takes no argument, and reads the outcome from `drag.outcome`. The reason above stands, and so does the late `use` that runs at once. The text above is unchanged.
