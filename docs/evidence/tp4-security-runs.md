# TP4 pipeline runs: DevSecOps gates (evidence)

Branch `claude/project-thread-x7spt6`, GitHub-hosted `ubuntu-latest` runners.
Times are UTC, 2026-12-05/06, from GitHub Actions job timestamps. One run each,
so treat every time as preliminary.

| Run | Commit | Result | What happened |
|---|---|---|---|
| [#7](https://github.com/Master-Max/uml-term-project/actions/runs/47585104287) | bd7e5f6 | Passed through dev | All four checks passed (about 50 s, in parallel). Build and push 23:57:46 to 23:59:57 (about 2 min, warm cache). Image scan passed in 27 s. Dev deploy and smoke checks 00:00:27 to 00:00:54. Health reported `sha-5007081`. Whole run about 4 min. Production skipped (not `main`). |
| [#6](https://github.com/Master-Max/uml-term-project/actions/runs/47584162066) | ebe4d68 | Blocked at image scan | Dependency audit now passed. Build took about 9 min (dependency change invalidated the cache). Trivy found 31 fixable issues (30 high, 1 critical), all in the npm CLI bundled with the `node:22-alpine` base image, none in the app's packages. Dev and production deploys skipped. Fixed by removing npm/npx/yarn from the runtime image. |
| [#5](https://github.com/Master-Max/uml-term-project/actions/runs/47583949415) | bace563 | Blocked at dependency audit | First run with the security gates. Lint, tests, secret scan and CodeQL passed. The audit gate found 41 high/critical advisories in production dependencies (6 critical, 35 high; plus 53 moderate, 8 low), including Next.js 16.2.4 remote-code-execution advisories. Nothing was built. Fixed by upgrading Next.js to 16.5.0, Prisma to 7.10, React to 19.3, and pinning patched `fast-uri`, `cross-spawn` and `effect` with yarn resolutions. |

## Run #5: dependency audit gate (excerpt)

```
Unique advisories by severity: {"moderate":53,"high":35,"low":8,"critical":6}
Audit gate FAILED: 41 high/critical advisories in production dependencies.
```

After the upgrade (local check before pushing run #6): `{"moderate":1}`, gate passed.

## Run #6: Trivy image scan (excerpt)

```
usr/local/lib/node_modules/npm/node_modules/tar/package.json   node-pkg   19
usr/local/lib/node_modules/npm/node_modules/brace-expansion/... node-pkg   5
usr/local/lib/node_modules/npm/node_modules/cross-spawn/...    node-pkg   2
(+ 5 more npm-internal packages with 1 each)
Total: 31 (HIGH: 30, CRITICAL: 1)
```

## Run #7: dev deploy smoke checks (excerpt)

```
[00:00:41] Starting ghcr.io/master-max/form-post-demo:sha-5007081 on port 8080
[00:00:51] Health: {"status":"ok","version":"sha-5007081","database":"ok"}
[00:00:51] All smoke checks passed for version sha-5007081
```

## Not yet run
- Jenkins pipeline (`Jenkinsfile`): written, needs a machine with Docker.
- Timed manual releases, rollback trial, approval-gated production stage on `main`.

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
