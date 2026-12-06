# TP3 pipeline runs (evidence)

All runs are on branch `claude/project-thread-uoerjx` in this repo, on GitHub-hosted
`ubuntu-latest` runners. Times are UTC on 2026-11-22. Durations are from the GitHub
Actions job timestamps. These are single runs, so treat every time as preliminary.

| Run | Commit | Result | What happened |
|---|---|---|---|
| [#1](https://github.com/Master-Max/uml-term-project/actions/runs/45082742144) | 14cb374 | Failed at lint | `eslint-config-next` needed the `typescript` package, which was not a declared dependency. Build and deploy were skipped. A setup error, not an app bug. |
| [#2](https://github.com/Master-Max/uml-term-project/actions/runs/45082891238) | e0fcf52 | Passed | Lint and test 23:22:18 to 23:23:15 (about 1 min). Build and push 23:23:17 to 23:31:15 (about 8 min, first build with an empty cache). Deploy to dev 23:31:18 to 23:31:46 (about 0.5 min). Production stage skipped because the branch is not `main`. |
| [#3](https://github.com/Master-Max/uml-term-project/actions/runs/45083779341) | fa91c0b | Failed at test (intended) | A deliberate change removed whitespace trimming from input validation. 2 of 7 tests failed, so build, dev deploy and production were all skipped. |

## Run #2: dev deploy smoke checks (excerpt)

```
Status: Downloaded newer image for ghcr.io/master-max/form-post-demo:sha-48762bf
[23:31:35] Starting ghcr.io/master-max/form-post-demo:sha-48762bf on port 8080
[23:31:43] Health: {"status":"ok","version":"sha-48762bf","database":"ok"}
[23:31:44] All smoke checks passed for version sha-48762bf
```

## Run #3: failing tests (excerpt)

```
✓ tests/api.test.js (4 tests)
× accepts a normal post and trims whitespace
× rejects a missing name and message
✓ rejects a message that is too long
FAIL tests/validate.test.js > validatePost > accepts a normal post and trims whitespace
FAIL tests/validate.test.js > validatePost > rejects a missing name and message
Tests  2 failed | 5 passed (7)
```

Jobs after the test job: Build and push image skipped, Deploy to dev skipped,
Deploy to production-like skipped. The break was reverted in the next commit.

## Note on commit IDs

On 2026-12-06 the branch history was rewritten so that every commit shows the
project author. That changed the commit IDs. The **Commit** column above uses the
current IDs. The log excerpts and image tags (for example `sha-48762bf`) are left
exactly as the pipeline printed them, so they show the original IDs.

| Original ID (in logs and image tags) | Current ID |
|---|---|
| b648244 | 14cb374 |
| 48762bf | e0fcf52 |
| 785bb49 | fa91c0b |
| 8a975c3 | bace563 |
| 18adbb3 | ebe4d68 |
| 5007081 | bd7e5f6 |
