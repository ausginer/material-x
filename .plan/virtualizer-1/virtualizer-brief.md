# A virtualizer, with a tree and React on top of it: the brief

**Written by the architect on 2026-12-28,** on the owner's task. It states what the package is for, what it must do, what is still open and what comes next. **No code exists, and nothing here is a numbered decision yet:** the decisions are minted with the design, after the probes and the owner's answers. The package has no name, so the brief is in the repository's record until it has one.

## What it is

A virtualizer keeps in the DOM only the rows of a long list that are in view, and a few beside them. This one is a package of its own, of the size and ambition of `@ydinjs/drag`, for pages with long lists of their own data. It isn't a helper for material-x.

**The owner decided, on 2026-12-28:**

- **Three layers, built in this order:**
  1. **The virtualizer.** It is the package's purpose, and the only layer that the first version needs.
  2. **The tree adapter.** It turns a tree with open and closed branches into the flat list that a virtualizer shows.
  3. **The React adapter.** It is optional, because the project itself uses little React and many of its users do.
- **The tree adapter fits two virtualizers,** this one and `react-window`. The purpose is to put the owner's library [`react-vtree`](https://github.com/Lodin/react-vtree) on the new tree while it stays a plugin for `react-window`.
- **`react-vtree` and React are wanted and not required.** Neither holds back the virtualizer, and neither shapes it at the cost of a page without React.
- **One package with three entries,** one for each layer (Q1).
- **Tables that scroll on both axes are in scope from the start** (Q2).
- **The references** are `react-window`, `@lit-labs/virtualizer` and Vaadin's virtual list.

**What it doesn't wait for, and what doesn't wait for it:** the date pickers and the scroll field go on with the code that they have ([below](#the-pickers-and-the-scroll-field)). Dragging in virtualized lists is `@ydinjs/drag`'s own extension, planned for after its 1.0.0 with the working name `yvirt` ([plan, §5](../../packages/drag/.plan/performance-plan.md#5-post-100-virtualized-lists)). It needs this package and isn't a part of it.

## The layers

| Who uses it | Its layers |
| --- | --- |
| A page without React, with a list | The virtualizer |
| A page without React, with a tree | The tree adapter on the virtualizer |
| A React page | The React adapter on the virtualizer, with the tree adapter or without it |
| `react-vtree` | Its own React components, with the tree adapter on `react-window` |

- **The virtualizer imports neither of the others.**
- **The tree adapter imports no virtualizer and no React.** It is a data structure that answers questions and reports changes. A few lines connect it to a virtualizer.
- **The React adapter imports the virtualizer.** It works without a tree.

## What the references do

Read on 2026-12-28 in the sources on each repository's default branch. The versions are the newest on npm that day. Nothing was run.

|  | `react-window` 2.5.7 | `@lit-labs/virtualizer` 2.1.1 | Vaadin's virtual list 25.4.1 |
| --- | --- | --- | --- |
| **Works without a framework** | No. It has a hook without markup of its own, `useVirtualizer` | Needs Lit | Yes, inside Vaadin's components |
| **Who makes the elements** | React | Lit | The virtualizer, through a callback, and it reuses them |
| **Rows of unknown height** | Measured, by `useDynamicRowHeight`, with the average for the others | Measured, with the average for the others | Measured, with the average for the others |
| **What holds the view still** | Not read | An anchor row, and a correction of the scroll position | The first visible row, when the number of rows changes |
| **Identity of a row** | Its index, or `rowKey` | The item itself, or `keyFunction`, by which Lit keeps a row's elements | Its index |
| **More rows than a browser has room for** | `List` sets the whole estimated height, with no limit | The height is cut at 8,200,000px | At most 100,000 rows are laid out, and an offset is added to their index |
| **The scroll container** | Its own element, or an ancestor or the window (`scrollElement`) | An ancestor or the window by default, or itself | Its own element |
| **Focus** | No code in `List` | No code in `Virtualizer.ts` | The focused row keeps its place in the DOM's order, and the next focusable row is brought into the DOM |

**What to take from each:** the layout around an anchor from Lit's, the care for focus and the offset from Vaadin's, and from `react-window` the small interface and its list of repaired faults, which is a free list of test cases.

## What the virtualizer must do

Each property has the reason that makes it expensive to add later.

1. **It makes no element and needs no framework.** It says which rows are needed and where each stands. The page, a component or React makes them. A material-x component keeps its lasting elements in its template (`repo:RD-129` property 3), React makes its own, and a page may reuse a few: one core serves the three only if it does none of it.
2. **A row is known by its key, and an index is only its place now.** An open branch, a sort or a filter changes every index after it. Measured heights, focus and a drag stay with the key.
3. **The view is a row and an offset in it, and pixels follow from that.** When a row above the view changes its height, or rows are added or removed there, the row that the user reads stays where it is. The date picker shows what happens otherwise: it takes its month from a scroll position divided by a width, and an error of half a pixel in the width becomes two months at the 1,500th ([proof-10](https://github.com/ausginer/material-x/blob/d667c50752f6dfabaf528a41fae4fadf0805e80b/.plan/reviews/date-pickers-1/feature-proof-2-claude.md)).
4. **Heights can be known, given by a function, or measured,** and one list can have all three. A height that is measured later never moves what the user reads, and doesn't end a scroll by a finger, a wheel or the scrollbar.
5. **The number of rows isn't limited by the browser's greatest box.** Chromium and WebKit stop at 33,554,432px, and Firefox at 17,895,698px ([reading](https://github.com/ausginer/material-x/blob/d667c50752f6dfabaf528a41fae4fadf0805e80b/.plan/date-pickers-1/checks/after-proof-far-years.txt)). Rows of 30px reach that at about 1,118,000 and 596,000. `react-vtree`'s documentation speaks of trees of a million nodes.
6. **A row can be held in the DOM while it is out of view.** The row with the focus is held, so the keyboard and a text in progress aren't lost, and so is a row that is dragged. `yvirt` needs it.
7. **It scrolls to a row by its key,** with a chosen alignment, at once or smoothly, also when the heights on the way aren't known. The scroll ends at the row and not near it. **The end of a scroll doesn't depend on `scrollend` alone,** because Chromium can stop a smooth scroll and fire none (proof-12 of the same review).
8. **The scroll container is the list's own element, an ancestor or the window.**
9. **Each row can say its position and the number of rows** (`aria-posinset`, `aria-setsize`), and the DOM's order is the list's order, so a screen reader and Tab go through it correctly.
10. **A list that isn't drawn yet, or no longer, breaks nothing.** It may be prerendered, hidden, or moved in the document, and it shows the right rows when it is drawn.
11. **Right-to-left and page zoom are in the first version,** with fractional sizes. Horizontal lists too: both of the date picker's faults were in a horizontal one.
12. **The cost of a scroll frame doesn't grow with the number of rows,** and no layout is read in a frame that needs none. The design gives the numbers after it has measured the references.

### What a table adds

A table that scrolls on both axes has rows and columns that are virtualized at the same time. Properties 1 to 12 hold for each axis, and a list is the case with one. So the design doesn't tie the core to one axis, and a page with a list doesn't pay for the second one.

1. **A cell is known by the key of its row and the key of its column.** Columns are moved, hidden and resized as rows are.
2. **The view is held on both axes at once.** A column that is added before the view moves nothing that the user reads.
3. **Rows and columns at the edges can stay in view:** a header, a footer, and the first or the last columns. They are in the DOM at every scroll position, and they stay aligned with the cells that scroll.
4. **A scroll sideways doesn't move the rows.** This is the hard one. The height of a row is that of its highest cell, and that cell may not be in the DOM. `react-window`'s own table, `Grid`, avoids the question: the sizes of its cells must be known before they are drawn. Known and given heights are owed. Whether a table can have measured ones is a question for the design (probe 6).
5. **Each cell can say its place** (`aria-rowindex`, `aria-colindex`), and the table its size (`aria-rowcount`, `aria-colcount`).

**A cell that spans several rows or columns isn't in the first version.** The architect proposed it and the owner agreed, on 2026-12-28.

## What the tree adapter must do

`react-vtree` 3.0.0 walks the tree with the page's generator, keeps the ids of the visible nodes in one array, and gives `react-window` the array's length, a key and a height for an index. It finds a node's index with `indexOf` over the whole array.

1. **It answers, for the visible rows:** how many there are, the key at an index, the index of a key, and the node with its depth, its state and its place among its siblings.
2. **It opens and closes branches,** one or many together, and keeps the state of the branches inside a closed one.
3. **It reports a change as rows removed and rows added at a place,** and not as a new list. The virtualizer needs that to hold the view (its property 3).
4. **A virtualizer that knows only indexes can use it.** `react-window` takes a count, a key and a height for an index, and a request to measure again from an index on. So everything above must be possible to say in indexes.
5. **It takes any shape of data,** as `treeWalker` does, and children that load when their branch opens.
6. **A large tree doesn't block the page while it is built.** `react-vtree` has `placeholder` for it.

**Two versions of `react-window` differ here.** `react-vtree` 3.0.0 is written for the first: it extends `FixedSizeList` and `VariableSizeList`. Version 2 has neither, and has `List` and `useVirtualizer` instead. `react-vtree`'s peer range is `>= 1.8.5`, which allows version 2, and its documentation installs `react-window` with no version. So a new project gets a pair that doesn't fit. It was read in the sources and not run. It is a fault of `react-vtree`, to repair there, whatever becomes of this package.

## What it won't do

- **Find in page doesn't find a row that isn't in the DOM,** and neither do printing and a screen reader's own list of a page's elements. No virtualizer repairs that. The documentation says so, and says when to use CSS `content-visibility: auto`, which keeps every row in the DOM, instead.
- **It draws nothing:** no scrollbar, no styles, no keyboard behavior of a list or a tree. The component that uses it owns them.
- **It loads no data.** It says which rows are in view, and the page loads them.

## The pickers and the scroll field

material-x has two small virtualizers of its own: `useScrollPool` for the date picker's months and years, and `createCells` for the scroll field's numbers. Neither is public, so either can be replaced later with no change for a user.

**They aren't a reason for the package, nor its model.** Their rows have one known size, their elements are a fixed few in a template, and their hard part is where a scroll comes to rest, which the two do differently. When the virtualizer exists, moving them to it is a good check of its size and its interface. Leaving them as they are is an acceptable result.

## Questions

### For the owner

- **Q1: one package, or one for each layer? Answered on 2026-12-28: (a).** The owner doesn't want more packages than are needed, and what `react-vtree` installs doesn't shape this one.
  - **(a) One package with an entry for each layer. Recommended.** The tree without the virtualizer is one import, and an unused entry costs a page nothing. The layers are released together.
  - (b) A package for each. `react-vtree` would then install the tree alone, and each change across layers is several releases.
- **Q2: is a table that scrolls on both axes in scope? Answered on 2026-12-28: (b).** [_What a table adds_](#what-a-table-adds) has what follows from it.
  - **(a) Not in the first version, and the design says how it would be added. Recommended.** Rows in both axes make measuring, holding the view and the DOM's order much harder.
  - (b) From the start.
- **Q3: which name?** Open. `yvirt` is drag's.

### For the probes

Each has one question, in the three engines. The first two can change the design.

1. **Can a script correct the scroll position while a scroll runs,** by a finger, by its momentum after the finger has left, by a wheel and by the scrollbar, without ending or bending it? It needs a real iPhone too, and the owner has one. If the answer is no in one engine, the correction has to wait or to go into the rows' places.
2. **How does a list go on past the greatest box:** by moving the laid out part at rest, as the scroll field does, or by a scale? What does the scrollbar do then?
3. **Does CSS scroll anchoring help or interfere,** and which engines have it?
4. **Does a row keep its focus, its selection and a running input method** when rows around it are added, removed and reordered?
5. **What do the references cost,** in bytes, and in time for a frame with 100,000 rows?
6. **How high is a table's row whose highest cell isn't in the DOM?** The probe compares a height that only grows as cells are seen with a row that measures all its cells once.

## How the design is judged

A [prototype](../../.agents/docs/agent-workflow.md#architecture-prototypes), which an implementer builds, with these pages. The first four judge the virtualizer, and only they are needed to go on with it:

1. **A list of 100,000 rows of unknown height,** in plain custom elements without React. Rows are added above the view while the user scrolls, and the row that they read stays.
2. **A list in the page's own scroll,** with content above it that changes its height.
3. **A million rows,** to the last one, in the three engines.
4. **A table of 100,000 rows and 1,000 columns,** with a header row and a first column that stay in view, in both directions of the text.
5. **A tree of files** on the tree adapter, with a branch of many files that opens above the view.
6. **`react-vtree`'s own stories,** with its tree replaced by the tree adapter and `react-window` unchanged.
7. **A file dragged into a folder** that is reached only by scrolling. It shows that property 6 is enough for `yvirt`, and builds nothing for `@ydinjs/drag`. Vaadin's list has a warning for native dragging: with a very high container, Chromium crashes and Safari becomes slow while it makes the drag image, so the list hides its rows then.

## Next

The owner starts this work with a task of its own. Until then no probe is run and nothing is built. Then, in this order:

1. The architect runs probes 1, 2 and 6, probe 1 on the owner's iPhone too, and then writes the design of the virtualizer alone, for lists and tables.
2. An implementer builds pages 1 to 4 of the prototype, the lists before the table, and the owner tries them.
3. The tree adapter's design follows, with pages 5 and 6, and then the React adapter.

Q3, the name, can wait until the package's directory is made.
