# Arming pull requests, and the merge queue

The plan for [`repo:RD-96`](../decisions/RD-96.md), for #464. The decision has the properties. This plan has the readings they rest on, the answers to O1 to O3, the steps and the owner's questions. Read at `origin/main` `c4b56b541`, on 2026-12-03, by the architect on `repo/auto-merge-1`.

## Readings

Each was read by the architect on 2026-12-03, through `gh` as the owner's account, `Lodin`, or from the files at `c4b56b541`.

1. **The repository's settings** (`gh api repos/ausginer/material-x`): public, owned by an organization; `allow_auto_merge` true; squash is the only merge method; `delete_branch_on_merge` true; the squash commit's title is the pull request's title and its message is blank; `allow_update_branch` false.
2. **The ruleset _Main protection_** (`gh api repos/ausginer/material-x/rulesets/20963220`): active on the default branch, no bypass actor. Its rules: `deletion`, `non_fast_forward`, `required_linear_history`, `pull_request` (0 approvals, squash only, `require_extra_approval_for_unattributed_changes` true), and `required_status_checks` (`verify` from GitHub Actions, integration 15368, `strict_required_status_checks_policy` true). No classic branch protection is set on `main`. `repo:RD-6`'s status records the strict check as the owner's choice.
3. **The places that say the owner merges:** `AGENTS.md` line 12; `agent-workflow.md` line 104 (§Stacks); `coordinator.md` lines 27 and 37 (§Route one bounded task); `.claude/agents/coordinator.md` line 40; `releasing.md` line 21. `test-architecture.md` line 98 says that the owner merges each baselines proposal, which stays true.
4. **`verify.yml`** has no `merge_group` trigger. `scope` passes `HEAD_SHA: github.event.pull_request.head.sha || github.sha`, which is `github.sha` on any event without a pull request. Concurrency is `verify-<pull request number, or github.sha>`, and only a `pull_request` run is cancelled. `deploy` runs only for a push or a dispatch on `main`. `measurements` stores the size reading only on a push, and reads the merge base's reading and comments only on a pull request. The `chromium` job uploads coverage to Codecov on every run, with `fail_ci_if_error: true`.
5. **`.scripts/ci-scope.ts`** branches on the event only for `workflow_dispatch`. Any other event decides by the message of _H_ and the range from the last fully verified ancestor. On a `merge_group` run _H_ is the merge group's commit, whose message is the queue's, not the pull request head's, so a `[noci]` on the head doesn't carry over: the run is full unless the queue's commit message carries the marker.
6. **`.coordinator/watch.sh`,** the coordinator's local script, 13 lines, excluded by `.git/info/exclude` and read in the main checkout. It enables no auto-merge. It calls `gh pr update-branch` on the lead whenever the lead is `BEHIND`, without reading the lead's `verify`. It exits at the first conflict or failed `verify` of any pull request in its list. It reads `verify` by grepping `gh pr checks`' text. It waits up to 180 minutes, and nothing in it skips a draft, a hold or a pending baselines proposal. `update-branch` writes a merge commit to the branch on GitHub, so the slot that holds the branch is behind it, and its next push is a non-fast-forward.
7. **GitHub's documentation** (the [merge queue page](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue), the [events page](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#merge_group), the [rules API](https://docs.github.com/en/rest/repos/rules), [`gh pr merge`](https://cli.github.com/manual/gh_pr_merge)):
   - a merge queue is available in any public repository owned by an organization;
   - a workflow must run on `merge_group` for its required check to report for a queue entry, and a check that doesn't report within the timeout is taken as failed;
   - the `merge_queue` rule's parameters are `merge_method` (`MERGE`, `SQUASH`, `REBASE`), `grouping_strategy` (`ALLGREEN`, `HEADGREEN`), `max_entries_to_build`, `max_entries_to_merge`, `min_entries_to_merge` (0 to 100), `min_entries_to_merge_wait_minutes` (0 to 360) and `check_response_timeout_minutes` (1 to 360);
   - an entry that fails leaves the queue, and the entries behind it are built again without it;
   - with a queue required, `gh pr merge` needs no merge strategy, and enables auto-merge when the required checks haven't passed or enqueues when they have; `gh` can't remove a pull request from the queue;
   - the queue gives what the strict up-to-date check gives, without updating the pull request's branch.

   **Not stated in the documentation:** whether the commit that lands on `main` is the merge group's commit; whether a landing fires a push event, deletes the head branch and fires closing keywords; whether the strict check blocks entry to the queue; what a push to a queued pull request does. Readings R1 to R7 read them.

## O1 to O3

- **O1: yes, `verify` fails on a missing or changed baseline.** `repo:RD-77`'s _Why_ records it: until a new row's baseline is merged, the unit's visual job fails. So an armed unit can't land before its proposal merges. Property 2.6 still waits for the proposal: a proposal left open when the unit's branch is deleted is retargeted or closed, and neither is wanted.
- **O2: no.** The push run on `main` stays (`RD-96` property 9).
- **O3: `hold`.** One plain word, and no label of the repository has it.

## Step 1 — `verify` on the merge queue

The implementer, on this branch, after this plan. The pull request carries the decision, this plan and the change. It changes `.github/`, so the owner merges it (`RD-96` property 3.3), and it says `Refs #464`.

- **`verify.yml`:**
  - `on:` gains `merge_group: types: [checks_requested]`.
  - The Codecov step of `chromium` runs when `!cancelled() && github.event_name != 'merge_group'`.
  - `measurements` doesn't run on `merge_group`.
  - Concurrency stays as it is. Its comment says that a `merge_group` run has the group of its own commit and isn't cancelled.
  - The file's header comment names the `merge_group` run and `repo:RD-96`.
- **`.scripts/ci-scope.ts`:** no change of logic. The doc comment says that _H_ on a `merge_group` run is the merge group's commit.
- **`.scripts/ci-scope.node.test.ts`:** a row with the event `merge_group` whose _H_ carries `[noci]` over a range of records only, which is `reduced`, and one whose _H_ carries no marker, which is `full`. **Witness:** with `decide` treating `merge_group` as it treats `workflow_dispatch`, the first row fails.
- **`RD-96`'s status:** _"**Implemented** by #N"_ for property 8, in a commit after the pull request opens.

**Proof.** The node tests, and `actionlint` if a run of it is available, or a reading of the YAML against the events page. A `merge_group` run can't be read before the queue exists, so property 8 is read in step 3.

## Step 2 — the owner's ruleset edit

After step 1 merges, because a merge group's run uses the workflow on `main`. One `PUT`, so the queue rule and the strict check change together. A strict check off without the queue would let a stale pull request land. 464-Q1's answer, (a), takes the strict check off in this edit (`RD-96` property 7.5).

```sh
gh api -X PUT repos/ausginer/material-x/rulesets/20963220 --input ruleset.json
```

```json
{
  "name": "Main protection",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "required_linear_history" },
    {
      "type": "pull_request",
      "parameters": {
        "allowed_merge_methods": ["squash"],
        "dismiss_stale_reviews_on_push": false,
        "dismissal_restriction": { "allowed_actors": [], "enabled": false },
        "require_code_owner_review": false,
        "require_extra_approval_for_unattributed_changes": true,
        "require_last_push_approval": false,
        "required_approving_review_count": 0,
        "required_review_thread_resolution": false,
        "required_reviewers": []
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "do_not_enforce_on_create": false,
        "required_status_checks": [
          { "context": "verify", "integration_id": 15368 }
        ],
        "strict_required_status_checks_policy": false
      }
    },
    {
      "type": "merge_queue",
      "parameters": {
        "merge_method": "SQUASH",
        "grouping_strategy": "ALLGREEN",
        "max_entries_to_build": 2,
        "max_entries_to_merge": 1,
        "min_entries_to_merge": 1,
        "min_entries_to_merge_wait_minutes": 0,
        "check_response_timeout_minutes": 120
      }
    }
  ]
}
```

- **`max_entries_to_merge: 1`,** so each pull request lands alone and gets its own push run (`RD-96` property 7.1).
- **`ALLGREEN`,** so each entry passes on its own tree.
- **`max_entries_to_build: 2`:** one entry ahead is built while the first finishes. Each run is nine jobs, and pull requests' runs share the runners.
- **`check_response_timeout_minutes: 120`:** `verify`'s longest path is `scope` (5), `system-deps` (30), `firefox` (20) and `verify` (5), 60 minutes by the jobs' limits, and twice that leaves room for waiting on runners. A failure reports at once, so the timeout matters only for a check that never reports.
- **The `pull_request` rule's parameters** are those read in reading 2. The `PUT` replaces the rules, so each one is sent as it was.

The architect reads the ruleset back through the API, records it here, and adds a dated note to `repo:RD-6`.

**Done 2026-12-03 by the owner.** The ruleset's `updated_at` is `2026-12-03T18:24:28.133Z`. The architect read it back at 18:25Z, as `Lodin`, with `gh api repos/ausginer/material-x/rulesets/20963220`:

- **Its `name`, `target`, `enforcement`, `bypass_actors`, `conditions` and `rules`** equal the JSON above, key for key and value for value. The `strict_required_status_checks_policy` is `false`. The `merge_queue` rule is `SQUASH` and `ALLGREEN`, builds 2 entries, merges 1, and has a 120-minute check timeout.
- **`gh api repos/ausginer/material-x/rules/branches/main`** gives this ruleset's six rules, `deletion`, `non_fast_forward`, `required_linear_history`, `pull_request`, `required_status_checks` and `merge_queue`, and no other ruleset's. `main` has no classic branch protection: `branches/main/protection` answers 404.
- **The repository's three other rulesets,** _Backup preservation_, _Prototype preservation_ and _Release tags_, aren't among `main`'s rules.

`repo:RD-6`'s status has the dated note. Step 3 follows.

## Step 3 — the acceptance readings

The architect, on the first pull requests that the queue lands. The owner enqueues them, because the coordinator doesn't arm until step 4 merges. The readings go in `checks/queue-reading.md` on a branch of this unit's, with each run, commit and pull request named. **R1 to R7 hold, or the queue isn't adopted** (`RD-96` property 11).

- **R1.** The commit that lands on `main` has the tree of the merge group's commit on which `verify` passed. The reading also says whether the two commits are one.
- **R2.** Each pull request lands as one commit on `main`, whose message is its title, and `main`'s history stays linear.
- **R3.** Each landed commit gets a push run of `verify`, `deploy` publishes from it, and `measurements` stores its size reading.
- **R4.** The head branch is deleted, and an open upper pull request of a stack is retargeted to `main`, or stays on the deleted base, which the coordinator retargets.
- **R5.** `Closes #N` in the description closes the issue, and the project's workflow sets the item to _Done_.
- **R6.** `gh pr merge --auto <number>` enables auto-merge on a pull request whose `verify` is pending and enqueues it once `verify` passes, and enqueues at once a pull request whose `verify` has passed.
- **R7.** A pull request whose base isn't `main`, such as a baselines proposal into a unit's branch, merges as before, without the queue.

**Read when it first happens, without holding the adoption:** an entry that fails leaves the queue and the others land (R8), and what a push to a queued pull request does (R9). If a push leaves the entry in the queue with its old commit, `RD-96` property 5.2 already prevents it.

**If a reading fails,** the owner sends the ruleset of reading 2 back with the same `PUT`, and the architect plans the fallback (`RD-96` property 12) as a unit of its own.

## Step 4 — the documents

After step 3 holds. A unit of its own on its own branch, because it changes project documentation ([one pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)). The implementer writes it and the owner merges it (`RD-96` property 3.2). The procedure is in one place, and the others link it.

- **`.agents/docs/coordinator.md`:**
  - A new section, _Arm a pull request_, after §Route one bounded task. It states `RD-96` properties 1 to 6: who arms and how, the conditions, the owner-reserved list with property 3's command as it is written there, `hold`, the audit comment, nothing routed to an armed branch, bringing `main` in, the digest, reverts and the release freeze. It cites `repo:RD-96`.
  - §Route one bounded task's last sentence says that starting another phase and releasing require authorization, and that a merge is armed as _Arm a pull request_ says, or is the owner's.
- **`AGENTS.md` line 12:** _"The owner merges pull requests: leave it open for the owner, and do not merge it or enable auto-merge"_ becomes: only the coordinator arms a pull request for merging, as `coordinator.md` §Arm a pull request says. No other agent merges a pull request or enables auto-merge, and the owner merges the rest.
- **`agent-workflow.md` §Stacks,** _Merge order_: the lower pull request merges first. The coordinator arms each one once its base is `main`, unless the owner reserves it.
- **`agent-workflow.md` §Authority and stopping boundary,** the sentence that says what `coordinator.md` owns: it owns the authorization required before another phase or a release, and no longer names a merge. A link to `coordinator.md` §Arm a pull request says which merges the coordinator arms. (Added 2026-12-03, on #482's feature proof, reviewer-1: the line said that `coordinator.md` owns _"the authorization required before another phase, a merge or a release"_.)
- **`.claude/agents/coordinator.md` line 40:** the checkpoint becomes _"before another phase, a release, or a merge that `coordinator.md` §Arm a pull request doesn't let you arm"_, where `coordinator.md` §Arm a pull request is a link to `../../.agents/docs/coordinator.md#arm-a-pull-request`. (The link added 2026-12-03, on #482's feature proof, reviewer-2.)
- **`releasing.md` step 1:** the owner tells the coordinator that a release starts, and merges the release pull request once the merge queue is empty. **Step 3:** after the release run has started, he tells the coordinator, and the freeze ends.
- **`test-architecture.md` line 98:** one sentence: a unit that uses the label is armed only after its proposals have merged, linking `coordinator.md` §Arm a pull request.
- **`work-queue.md` §Labels:** `hold` joins the list of labels that aren't queue labels. It is the owner's, and keeps a pull request from being armed, as `coordinator.md` §Arm a pull request says, with a link to that section. (Amended 2026-12-03, on #482's feature proof, reviewer-2 and reviewer-3. It said: _"It is the owner's, and holds a pull request from being armed (`repo:RD-96`)."_)
- **`handoff.md` §Publish the branch:** `RD-96` property 10, the fetch and merge before a push, and the non-fast-forward resolved the same way, never by force. It cites `repo:RD-96` property 10 and doesn't link §Arm a pull request, which doesn't state property 10. (The second sentence added 2026-12-03, on #482's feature proof, with `RD-96` property 13's amendment, and dated on #484's feature proof.)
- **`RD-96`'s status:** that it holds for properties 1 to 6, 10 and 13 by the pull request, and for property 7 by the owner's ruleset of step 2.

The coordinator creates the label `hold` when this unit merges. `.coordinator/watch.sh` is then no longer used. It is local and untracked, so nothing in the tree removes it.

## Questions for the owner

### 464-Q1 — Does the strict up-to-date check go when the queue comes?

`RD-6` records the strict check as your choice. The queue verifies each pull request on `main` together with the entries ahead of it, which is what the strict check guarantees, without updating the branch.

- **(a) It goes, in the same ruleset edit that adds the queue.** No branch is updated for being behind, and no slot's push is then rejected for it.
- **(b) It stays.** The documentation doesn't say whether a pull request that is behind can enter the queue. If it can't, every merge makes the rest stale again, and someone updates them one at a time, as the watcher does.

**Recommendation: (a).** It is one edit, and the strict check never goes without the queue: step 3's fallback sends back the ruleset as it is today.

**Answer: (a),** chosen by the owner on 2026-12-03 and relayed by the coordinator. `RD-96` property 7.5 states it, and step 2's rule has it.

### 464-Q2 — Which further paths are owner-reserved?

Your list reserves `AGENTS.md`, `CONTRIBUTING.md`, `.agents/docs/` and `.claude/agents/`. Other files in the tree also set what agents are told, what they may do, and where they run:

- `CLAUDE.md`, the Claude harness file that imports `AGENTS.md`;
- the rest of `.claude/`: its skills today, and any settings file added later;
- `.codex/`: `config.toml` sets Codex's `sandbox_mode = "danger-full-access"` and `approval_policy = "on-request"`, and its skills;
- `.devcontainer/`: the container's mounts and the scripts it runs at creation and at each start;
- `.scripts/cl.sh`, which starts each role session with its model and effort.

Options:

- **(a) Reserve them all,** with the four that you listed.
- **(b) Reserve only the four that you listed.**

**Recommendation: (a).** A pull request that the coordinator arms would otherwise change the agents' permissions or environment with no reading of yours. The boundary that `RD-96` sets is policy only, because every agent writes through your account.

**Answer: (a),** chosen by the owner on 2026-12-03 and relayed by the coordinator. `RD-96` property 3.2 lists the paths, and property 3's command checks them.
