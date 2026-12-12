# Jenkins comparison setup

The `Jenkinsfile` at the repo root runs the same stages and gates as the GitHub
Actions workflow, so the two can be compared on setup effort, upkeep and
release controls. It is meant to run on the M910q server (Ubuntu + Docker),
the same machine used for the manual release trials.

## Steps to run it

Start a timer before step 1 and write down the time after each step.

1. On the server: `git pull`, then
   `docker compose -f jenkins/docker-compose.yml up -d --build`
2. Open http://<server>:8081 (8081 because the manually deployed app uses 8080).
   Get the unlock password with
   `docker compose -f jenkins/docker-compose.yml exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword`,
   choose **Install suggested plugins**, and create an admin user.
3. Manage Jenkins -> Credentials -> add a "Username with password" credential
   with id `ghcr` (your GitHub username + a classic token with `write:packages`).
4. New Item -> Multibranch Pipeline -> Branch source GitHub, repository URL
   `https://github.com/Master-Max/uml-term-project` (public, no credential needed).
   Save; Jenkins scans branches and starts a build of `main`.
5. The production approval step only lets `release-approvers` click Deploy.
   Either create that group/user, or click Deploy as the admin (admins can
   always approve) and note which you did.

## What to record

| Item | Value |
| --- | --- |
| Setup time, steps 1-5 (min) | |
| Problems hit during setup | |
| First build: pass/fail, which stage | |
| Build time to "Approve production" (from Stage View) | |
| Time waiting at approval / time for production stage | |
| A second build (Build Now) duration, with caches warm | |

Screenshots worth taking: the Stage View after a full run, the approval prompt,
and the Credentials page (with the token hidden).

Note: the Jenkins agent here runs as a container on one machine. Unlike the
GitHub-hosted runner, nothing is thrown away after a run, so the workspace,
images and the Jenkins server itself need to be cleaned, patched and backed up.
To remove everything afterwards: `docker compose -f jenkins/docker-compose.yml down -v`.
