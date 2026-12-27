# Answering a finding

> Retrieved before you answer a finding of a feature proof, reply to an argument about one, or judge a dispute.

## Who answers

- **The author answers each finding.** For the code and its tests, the author is the session that wrote them. For the plan or the contract, it is the plan's architect.
- **An implementer's argument against the plan goes to the plan's architect.** An argument that a property is wrong or too wide is one.
- **A requirement, an answer or a question of the owner's isn't theirs to change:** not the author's, not the reviewer's and not the judge's.

## The discussion

1. **The author answers with a repair or with an argument:** the finding isn't real, its tier is wrong, the case isn't worth its code, or a property is too wide. For the last one, the author proposes a narrower property and gives the reason.
2. **A round is one message of the author and one reply of the reviewer,** about all disputed findings together. There are at most three. The two write to each other directly when both prompts say so and name the other session. Otherwise the coordinator carries the messages.
3. **A probe settles a question of fact.** The code of the disputed part doesn't change during the discussion.
4. **An agreement needs no ruling.** When it changes a property, the plan's architect amends the finding and the plan.
5. **The reviewer writes the outcome in the review's file:** what was agreed, the number of rounds, and the judge's ruling when there is one.

## The judge

**The judge is an architect who hasn't worked on the unit, and the ruling is final.** The coordinator calls one only when the two sides don't agree and something depends on the dispute.

- **After three rounds,** or earlier when neither side added anything new in a whole round. New is a fact, a probe's result, an argument, a narrower property or a third way. One side alone can't end the discussion by calling the other's message a repetition.
- **When nothing depends on the dispute, there is no judge.** The finding is then repaired, or left, in the same way whichever side is right, as with most differences on the tier alone. The reviewer's assessment stands, the author's objection is recorded beside it, and the discussion ends. A tier that decides something, such as whether the finding holds the unit, is a real dispute.

## Assess the other side's position

This is for the author, the reviewer and the judge. Assess the position on its merits. First check the facts that decide it: read the recorded probe and its output, and run it again only if you doubt it or the code has changed since. Say which facts you ran and which you only read. Then ask:

1. Is it true, and what does it break: the issue, the plan or a documented rule? The plan itself can be wrong or too wide.
2. Can correct use reach it, as [`CONTRIBUTING.md`](../../CONTRIBUTING.md) §1.1 defines correct use? If it can, name a real case, or say that you know none. For a text or a test, say whom it misleads or what it lets pass.
3. What happens if it stays as it is? Is that worse than on `main`?
4. Is there a simpler rule or design in which the case doesn't arise?
5. What does each way cost: code, new cases, the risk of a new defect, and what is given up?

Three limits:

- **The tier follows from the consequence alone** ([review-findings.md](review-findings.md#tier)). A case that nobody knows, the state of `main` and the cost help to decide whether and how to repair. They don't change the tier.
- **"We know no case" doesn't excuse a wrong result or a failed build that correct use can reach.** It can justify a narrower property, when each case given up still ends in a correct result with less information, or in a clear error, and the plan names these cases.
- **"`main` has it too" doesn't excuse a defect that the unit is meant to repair.** Any other real defect that stays gets an issue.

Then accept the position, reject it or propose a third way, and give the reason that decides it. Leave out the questions that didn't matter. Don't agree only to finish, and don't defend a position only to win: change it for a fact or a reason, and name that.

### The author

Do this for each finding, also for one that you accept, where one line is enough. Ask question 4 before you write a repair, above all when an earlier repair caused the finding. If you say that a case can't arise, show why. Your rejection doesn't close a finding: the reviewer agrees, or the judge rules.

### The reviewer

Do this for each argument of the author. Withdraw a finding when it is shown to be wrong, not because its repair is expensive: cost is a reason for a narrower property. Agree to a narrower property only if it still does what the issue asks and you can test it. Your agreement is about the property, not the code: the recheck proves the code anew.

### The judge

Do this for both positions, and also check the facts that both sides take as given. You don't have to choose a side or a middle: a third way is open to you. Your ruling states the property that must hold, the cases given up and the reason, and the tier if it is disputed. It doesn't prescribe the code.
