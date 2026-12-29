# Mx Reviewer's readings when the feature proof of #1257 stopped, at e9ba01c0a

No verdict. The probe is stopped-proof-1257.browser.test.ts.txt; its rows on a canceled click expect the old contract.

- #1242, Chromium only, 723 rows passed, whether the list is open, for mx-menu and mx-fab-menu: an item written directly, passed on by a page's element (open root, closed root, two levels) or a slot's fallback content closes the list when a listener removes it. So does a press on a span or on an element with its own shadow tree inside the item. An item inside a slotted div leaves the list open, also when it removes itself.
- From the source, not run: useItemClickFocus finds the clicked item with getItems() in the host's capture phase. A capture listener on the document that removes the item runs before that, so getItems() misses it. The event's path still has the item.
- #1247, by reading: both properties hold, and the text doesn't depend on #1242's approach. Open point: "without popover="manual"" includes popover="hint", which a browser that doesn't know it treats as manual.
- Not done: Firefox, WebKit, the affected test files, the mutations, the focus after each case.
