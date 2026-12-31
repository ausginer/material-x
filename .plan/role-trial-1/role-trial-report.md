# The role trial: one architect session for a whole unit

**Recorded 2026-12-23 by the architect, on `repo/role-rules-1`,** from the coordinator's files, which git doesn't track. The owner started the trial on 2026-12-22 and assessed it with Mx Architect Explainer on 2026-12-23. [`repo:RD-238`](../decisions/RD-238.md) is the decision that rests on it, and [`repo:RD-239`](../decisions/RD-239.md) came with it.

## The question

Does a small unit cost less when one architect session decides, plans and implements it, in place of an architect and an implementer? The [terms](checks/terms.txt) are as the coordinator kept them, with the owner's changes during the trial and a line for each unit.

## Readings

Output tokens in thousands, as the [letter](checks/letter.txt) gives them. They don't include the closing by another architect.

| Unit | Pull request | Author | Reviewer | Sum | Findings |
| ---- | ------------ | ------ | -------- | --- | -------- |
| #942 | #962         | 267    | 145      | 412 | 11       |
| #745 | #973         | 105    | 81       | 186 | 4        |
| #952 | #972         | 35     | 39       | 74  | 4        |
| #949 | #983         | 58     | 52       | 110 | 3        |
| #950 | #1047        | 43     | 30       | 73  | 0        |

- **The cost.** The trial's median is 111 (110 from the rounded numbers above). Ordinary units with at most two sessions per role have a median of 117 over two days (28 units) and of 76 over an earlier eight days (42 units), closings included. So one session saved nothing visible, and the times show no clear difference.
- **The findings.** 16 of the 22 concern the plan or the contract. In #952 and #949 they are about wording. In #942 and #745 the plan was wrong on behavior. Those two units designed a new mechanism, and the other three applied a solution that the project had.
- **The discussions.** Three took place, of one round each. No finding was declined as a whole, and no judge was called.

## Limits

- **Five units,** so the line between the two kinds of unit is a careful conclusion.
- **Not read:** whether an implementer would have caught the plans' errors, and the share of such findings in ordinary units.
- **#950's last recheck was still running** when its tokens were read. #745's author also accepted #952's closure in the same session.
- **The token readings are relayed.** The coordinator's [script](probes/usage.py.txt) reads session transcripts, which aren't in the repository, and gives a session to the branch that its prompts name most often. Its first output is the [baseline](checks/baseline.txt). The architect compared the findings of #942 and #745 with their review files, and took the other numbers from the terms and the letter. The medians weren't computed again.
