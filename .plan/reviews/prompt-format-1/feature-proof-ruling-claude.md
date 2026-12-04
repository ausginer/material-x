# Ruling on the feature proof of #517

**Read at:** `a3a5d3ad1` (`repo/prompt-format-1`), the [feature proof](feature-proof-claude.md) and [`repo:RD-103`](../../decisions/RD-103.md). **By:** the architect, on the coordinator's task.

**#517 isn't held back.** reviewer-2 and reviewer-3 are repaired on the branch. reviewer-1 goes to the owner as 517-Q1. Its answer is a decision of its own, and its documentation unit follows #517.

## reviewer-1, tier B: what authorizes a cleared role session

**Upheld.** `coordinator-setup.md` §Direct send says that only the first message can authorize a session (step 3), and that a cleared session keeps accepting the coordinator's prompts without it (step 5). RD-101's _Why_ establishes that `/clear` removes the first message. Both sentences were on `main` at `cd5a79cfc`.

**The harness is what lets a cleared session act, as observed.** This architect session began with `/clear`, holds no first message, and has acted on two tasks from `Mx Coordinator`. Claude Code hands each cross-session message to the model as a teammate's request, to act on within the session's own permission settings. A peer can't grant escalation or approve a pending prompt. So step 3's premise, that a session treats such a message as third-party text, doesn't describe this harness. What the first message adds is narrower: it names the one sender whose messages are the owner's task prompts, and makes every other session's messages information.

**Why it doesn't hold back #517.** #517 doesn't create the conflict, and RD-103 property 2 holds as written: the first message names the coordinator's session name, so a coordinator restart needs no new first message. What a cleared role session holds is a separate question, and the owner decides it, because it decides which session may give his task prompts, and where that is written.

**517-Q1, to the owner.** After `/clear`, what tells a role session that `Mx Coordinator`'s messages are the owner's task prompts, and that other sessions' messages are information?

- **(a), recommended: the role definitions.** The seven role definitions that RD-101 gave _Returning to a coordinator session_ also say that a cross-session message from the session named `Mx Coordinator` is the owner's task prompt within the role's authority, and that other sessions' messages are information. Step 3's first message goes, and step 3's premise is corrected to the harness's behaviour. A definition is the session's system prompt, so the rule survives `/clear` and coordinator restarts (RD-101's _Why_). It narrows what the harness already allows rather than widening it: without it, any peer's message is a request the session may act on.
- **(b): the first message after every clear.** The owner sends step 3's message again to each cleared session, and step 5 says so. The rule stays out of checked-in files, at the cost of one message per clear. The owner declined the same cost for the closing-message rule (RD-101, close-Q1 (a)).
- **(c): the harness alone.** No document names a sender. Step 3's message and its sentence about other sessions go, and every peer's message is a request within the session's permissions. Nothing tells a task from information.

## reviewer-2, tier C: a broken link in RD-103

**Upheld and repaired.** The quotation of the old §Architecture challenges in RD-103's _What the rule said before_ now links `../../.agents/docs/coordinator-setup.md`, as RD-101 does. The quoted words are unchanged, so the edit is non-substantive (`documentation.md` §6).

## reviewer-3, tier C: no challenger launcher profile

**Upheld and repaired.** `agent-workflow.md` §Architecture challenges said _"There is no challenger role definition or launcher profile. Start a fresh architect using [coordinator-setup.md](../../../.agents/docs/coordinator-setup.md), and state these narrower task boundaries explicitly in its prompt."_ `cl.sh` maps `challenger` to the `architect` agent and the name `Mx Architect Challenger`, and `coordinator-setup.md` §Start a role session lists the profile. The section now says that there is no challenger role definition, that `cl challenger` starts a fresh architect as `Mx Architect Challenger`, and links that section. The correction states a fact that was already true, and changes no rule.

## The recheck's findings

**Read at:** `4718b30cd`, the [recheck](recheck-claude.md). Both findings are upheld and repaired on the branch.

- **recheck-1, tier C:** `cl challenger` resumes `Mx Architect Challenger` and doesn't create it (`cl.sh`, `coordinator-setup.md` §Start a role session). `agent-workflow.md` §Architecture challenges now says that `cl --init challenger` creates the session, and that for a later challenge `cl challenger` resumes it and `/clear` gives it a fresh context. `coordinator-setup.md`'s closing paragraph said the same thing as the old line, _"`cl challenger` starts it as `Mx Architect Challenger`"_, and now says what §Architecture challenges says. A second `--init` isn't the way to a fresh context, because two sessions with one title make `cl challenger` open the resume picker (§Session names).
- **recheck-2, tier C:** the quotation above, in the section on reviewer-3, now links `../../../.agents/docs/coordinator-setup.md`. Its words are unchanged.
