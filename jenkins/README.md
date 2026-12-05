# Jenkins comparison setup

The `Jenkinsfile` at the repo root runs the same stages and gates as the GitHub
Actions workflow, so the two can be compared on setup effort, upkeep and
release controls.

**Status:** written, not yet run. The cloud environment used for the GitHub
pipeline has no Docker daemon and can't reach the Jenkins update servers, so
the Jenkins trial has to run on a machine with Docker.

## Steps to run it

1. `docker compose -f jenkins/docker-compose.yml up -d --build`
2. Open http://localhost:8080, paste the unlock password (command in the compose
   file), choose **Install suggested plugins**, create an admin user.
3. Add a credential with id `ghcr` (GitHub username + a token with `write:packages`).
4. New Item -> Multibranch Pipeline -> GitHub source `Master-Max/uml-term-project`.
5. Create a user or group `release-approvers` for the production approval step.
6. Record setup time (steps 1-5) and each run's duration for the comparison.

Note: the Jenkins agent here runs as a container on one machine. Unlike the
GitHub-hosted runner, nothing is thrown away after a run, so the workspace,
images and the Jenkins server itself need to be cleaned, patched and backed up.
