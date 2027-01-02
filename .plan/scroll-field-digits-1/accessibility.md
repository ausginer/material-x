# Input for a documentation pull request: the numbers of a scroll field and enlarged text

**Written 2027-01-02 by the implementer, for [#1348](https://github.com/ausginer/material-x/issues/1348)** and [`repo:RD-293`](../decisions/RD-293.md) property 5. This unit doesn't apply it, because a change to project documentation has a pull request of its own.

## For `.agents/docs/accessibility.md`

In _Scroll Field_, _Missing requirements_, before the last item, _The field wasn't read with a screen reader_. The link is written for the document's directory:

> - The numbers don't follow the text size of the browser. Material asks that text grows to at least 200%, and the owner decided this exception ([`repo:RD-293`](../../.plan/decisions/RD-293.md)). A zoom of the page enlarges them. `[Docs]`

## For `mx-time-picker`

The picker (#1403) has two scroll fields inside, so its hour and its minute keep their size too. Both texts hold once #1348 and #1403 are on `main`.

**Its section for `accessibility.md`** is in `.plan/time-pickers-1/accessibility-section.md`, on #1403's branch. The first item of its _Missing requirements_ names the colon alone. It becomes:

> - **The hour, the minute and the colon between them don't follow the user's text size.** Material asks that text grows to at least 200%, and the owner decided both exceptions: the numbers' in [`repo:RD-293`](../../.plan/decisions/RD-293.md), and the colon's in [`repo:RD-219`](../../.plan/decisions/RD-219.md) property 17. A zoom of the page enlarges them. `[Docs]`

**Its page,** `packages/material-x/src/time-picker/time-picker.mdx`, in the list _Accessibility_. The item _Enlarged text_ becomes:

> - **Enlarged text:** the periods and the support text follow the user's text size. The hour, the minute and the colon keep their size, and a zoom of the page enlarges them.
