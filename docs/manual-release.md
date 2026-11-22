# Manual release procedure (baseline)

This mirrors how the real work app is released today: push, merge to main, SSH to the
server, pull, rebuild the container, and check it by hand. Use it to time the manual
baseline for the report.

## What to record for each trial

| Field | Notes |
|---|---|
| Date / trial # | |
| Start and end clock time | Elapsed time = whole release, including waiting on builds |
| Hands-on time | Only the minutes you were actively typing, clicking or checking |
| Number of manual steps | Count each command or check below |
| Result | Worked / failed, and what you saw |
| Notes | Anything that went wrong or needed a retry |

Use a stopwatch you can pause: run it for hands-on time and pause it while you only wait
on a build.

## Steps

This mirrors the real process: push, merge, SSH in, run the deploy script.

1. Make a small visible change on a working branch (for example, change the page heading).
2. `git push` the branch to GitHub.
3. Merge the branch into `main` on GitHub.
4. SSH into the test server (or open a terminal on the machine acting as the server).
5. `cd` to the repo and run `deploy/manual-deploy.sh` (first time: `--full`).
6. Check it by hand: open `http://<server>:8080`, confirm the change shows, submit one
   post, and confirm it appears in the list.

The script prints a clock time for each step and its total run time, so save its output.

## Manual rollback (optional trial)

There is no stored previous image in the manual process, so rolling back means checking
out the previous commit and rebuilding:

1. `git log --oneline` and pick the previous commit.
2. `git checkout <commit>`
3. `cd demo-app && docker compose build && docker compose up -d --force-recreate`
4. Check the page again. Record elapsed and hands-on time the same way.
