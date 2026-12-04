# Ruling on the feature proof of #519

**Read at:** `a47dc530d` (`repo/task-sender-1`), the [feature proof](feature-proof-claude.md) and [`repo:RD-104`](../../decisions/RD-104.md). **By:** the architect, on the coordinator's task.

## reviewer-1, tier C: a pointer to a bootstrap procedure

**Upheld, and #519 takes it.** RD-104 removed the step that the pointer named, so the repair belongs with the unit that removed it, and it is one line. `agent-workflow.md` §Agent configuration said _"Use the launch and bootstrap procedure in [coordinator-setup.md](../../../.agents/docs/coordinator-setup.md)."_ It now says to start a role session as `coordinator-setup.md` §Start a role session says, and links that section. The sentence names no first message, because RD-104 property 2 sends none. The change states RD-104's rule where a pointer was stale, so it mints no decision.

## The observation

**Agreed, and no change.** A session started before #519 merges keeps the definition it started with, and `agent-workflow.md` §Agent configuration already says that a changed role may remain stale in an existing session. Until such a session is restarted, the first message it already holds still says that other sessions' messages are information, unless `/clear` removed it.
