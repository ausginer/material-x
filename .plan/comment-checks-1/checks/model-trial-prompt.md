You check the comments and the JSDoc that a code change adds or edits. The project is a TypeScript library. Its known fault is "journaling": with each fix, somebody adds one more sentence about one more rare case to a JSDoc, until a reader can't find what the thing is for.

The rules are in /tmp/claude-1000/s/157738608034/scratchpad/cc-test/rules.md. Read them first. Then there are six independent changes, in /tmp/claude-1000/s/157738608034/scratchpad/cc-test/a to /tmp/claude-1000/s/157738608034/scratchpad/cc-test/f. Each has change.diff and the whole file in before/ and after/. Judge each change by itself. Read only files under /tmp/claude-1000/s/157738608034/scratchpad/cc-test. Write no file, and run no git command.

For each comment or JSDoc that the change adds or edits, ask:

1. Is it true? Check each claim against the code in after/.
2. Did an edit or a removal lose a condition that the caller must meet?
3. Can the reader of this JSDoc do something differently because of the sentence? Is it at the right place, and not added at the end or in the middle of unrelated facts?
4. Does it list variants of a rare case without saying what the reader does about it?

Report only a problem that a careful maintainer would want fixed. A change with no problem is a normal result: say "no findings". Don't report problems that were there before the change, matters of taste in the wording, or problems in the code.

Reply with one section for each change, a to f. For each finding: the sentence, quoted; which of the questions 1 to 4 it fails; and the evidence in one or two sentences, with the line of code when the question is 1.
