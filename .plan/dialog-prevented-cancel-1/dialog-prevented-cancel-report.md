# #835: the documentation and the example of a prevented `cancel`

The implementer's report on #835 r1, with `repo:RD-151` property 4 at `0aae69418`. The element's code doesn't change.

- **Property 1:** the class's description and the `@event cancel` line in `dialog.ts`, and _Opening and closing_ in `dialog.mdx`, state the browser's limit.
- **Property 2:** the example in `dialog.mdx` and the story `UnsavedChanges` open the question only when `cancel` is cancelable.
- **The row** is in `dialog.browser.test.ts`, under _mx-dialog closing (D13)_.
- **proof-1 of [#834's feature proof](../reviews/safari-closedby-1/feature-proof-claude.md):** the comment of the row on a prevented `cancel` names Safari 27.3, and says that both dialogs stay open in 27.2.

The witnesses pass in Chromium, Firefox and WebKit, and fail there with their mutations ([output](checks/witnesses.txt), [the story's probe](probes/unsaved-story.browser.test.ts.txt)).

## Notes

- **The story's `close` listener changed too.** It used to forget the edits at each `close`, so a form that closed on an Escape kept its text, and once it was opened again, the next Escape closed it without a question. It now forgets them only when the dialog closes with an answer, `save` or `discard`. The contract names only the condition on `cancel`.
- **The number of presses isn't fixed at two or three.** It grows with what happened earlier in the document: the row's page could refuse 2 presses with the row alone and 16 in the whole file, the same in the three engines. What raises it wasn't examined. The documentation states no number, so it holds. The row presses until the dialog closes or the row times out.
