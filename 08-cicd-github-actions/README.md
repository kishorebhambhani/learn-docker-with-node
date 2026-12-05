# Stage 8 - CI/CD with GitHub Actions

## What's new in this stage

In stage 2 you pushed an image to Docker Hub by hand. This stage lets
GitHub do it for you. The app and the Dockerfile are the same as before.
The only new idea is:

> A **workflow** is a file in your repo that tells GitHub to run steps -
> here, build an image and push it - every time you push code.

## The idea in one sentence

Instead of remembering `docker build`, `docker login`, `docker tag` and
`docker push`, you commit a file once and GitHub runs them on a fresh
machine for every push.

## Where the workflow lives

GitHub only reads workflows from `.github/workflows/` at the **root of the
repository**, so this stage is split in two. The workflow file must also be
committed to the branch you push; a local file that has not been committed
and pushed cannot start a GitHub Actions run:

| Location | What it holds |
|---|---|
| [`.github/workflows/08-docker-publish.yml`](../.github/workflows/08-docker-publish.yml) | The workflow - the new idea |
| `08-cicd-github-actions/` (this folder) | The app, the Dockerfile and this README |

This is the one stage that can't be fully self-contained, because the
workflow has to sit where GitHub looks for it.

## A few GitHub Actions building blocks

A workflow is written in YAML. This workflow uses a few common building
blocks:

| Term | Meaning here |
|---|---|
| Event / trigger | `push` starts a run for a matching push. `workflow_dispatch` adds a manual **Run workflow** option. |
| Filter | `branches` and `paths` under `push` decide which pushes start a run. Here, any branch can match, but the commit must change this stage or the workflow file. |
| Runner | The temporary machine that runs the job. Here it is `ubuntu-latest`. |
| Job | A group of work run on a runner. This workflow has one job: `build-and-push`. |
| Step | One operation in a job. Steps run in order; one can run a shell command or call a reusable action. |
| Action | A reusable step, such as `actions/checkout` or `docker/login-action`. |
| Secret | A protected value provided by repository settings, such as the Docker Hub token. Secrets are referenced in the workflow but their values are not written into it. |

`uses:` calls an action, while `run:` executes a command on the runner.
Expressions such as `${{ secrets.DOCKERHUB_TOKEN }}` and
`${{ steps.vars.outputs.tag }}` pass settings and step outputs into later
steps.

## What the workflow does

| Step | Same as doing this by hand |
|---|---|
| Check out the code | `git clone` on a brand-new machine |
| Work out the image tag | choosing a version tag, as in stage 2 |
| Log in to Docker Hub | `docker login` |
| Build and push | `docker build`, `docker tag`, `docker push` |

It runs on a push to **any branch**, but only when files in this folder (or
the workflow file itself) change. Each commit produces its own tag, such as
`sha-3f9c2ab`. The workflow runs from the branch version of
`.github/workflows/08-docker-publish.yml`; make sure that file is included
in the commit you push.

## Prerequisites

- **Docker Desktop** - needed only for the optional local run and the final
  pull-and-run check.
- A **GitHub** repository containing this code. Fork
  [learn-docker-with-node](https://github.com/kishorebhambhani/learn-docker-with-node)
  or push the folders to your own repo. Workflows run in *your* repository,
  not in the original.
- A free [Docker Hub](https://hub.docker.com/) account, as in stage 2.
- GitHub Actions must be enabled for the repository, and its Actions
  permissions must allow the actions used by the workflow.

## One-time setup: give GitHub access to Docker Hub

GitHub needs permission to push to your Docker Hub account. Use an access
token, **not your password**.

1. On Docker Hub, open **Account settings > Personal access tokens** and
   generate a new token with **Read & Write** permission. Copy it now - it is
   shown only once.
2. In your GitHub repository, open **Settings > Secrets and variables >
   Actions > New repository secret** and add two secrets:

| Secret name | Value |
|---|---|
| `DOCKERHUB_USERNAME` | your Docker Hub username (lowercase) |
| `DOCKERHUB_TOKEN` | the access token from step 1 |

Secrets are encrypted, hidden in logs, and never appear in the workflow
file. That is why it is safe to commit the workflow to a public repo.

## How to test: push a branch and inspect the run

Use a throwaway branch so you can experiment freely:

```bash
git switch -c try-ci

# Confirm the workflow file is committed on this branch:
git ls-tree HEAD -- .github/workflows/08-docker-publish.yml

# Change the message in 08-cicd-github-actions/main.js, then:
git add .
git commit -m "Try the CI workflow"
git push -u origin try-ci
```

The `git ls-tree` command should show
`.github/workflows/08-docker-publish.yml`. If it prints nothing, the
workflow is not committed on this branch: add and commit that file before
pushing. GitHub needs the workflow file in the pushed branch to run the
`push` trigger. The pushed commit must also change a path matched by the
workflow's `paths` filter.

After pushing, open the repository's **Actions** tab and select
**08 - Build and push to Docker Hub**. Find the run for branch `try-ci` and
open it. Check the commit shown on the run, then open the
`build-and-push` job to follow each step's log. A green check means the job
completed, including the image push; the **Show what was pushed** step
summarizes the image tag.

To start a run manually, use **Run workflow** on the workflow page and
select a branch. For this button to be available, the workflow file must
be present on the repository's default branch. The branch selector chooses
which branch ref the manual run uses. A manual run is not subject to the
`push` event's path filter.

If no run appears, check that the workflow file is committed on the branch,
that the pushed commit changed a path matched by the filter, and that
GitHub Actions is enabled. If the run is blocked before its steps start,
check **Settings > Actions > General > Actions permissions**; repository or
organization policy must allow `actions/checkout` and the Docker actions.
If a step starts and fails, open that step's log. Login failures commonly
mean a missing or incorrect `DOCKERHUB_USERNAME` or `DOCKERHUB_TOKEN`
repository secret.

Check the result on Docker Hub: the `hello-docker-ci` repository now has a
tag like `sha-3f9c2ab`. To find the tag for your commit:

```bash
git log -1 --format=%h
```

Use Compose to pull and run the exact image tag.

**Before running the commands below, replace every occurrence of
`<REPLACE_USER_NAME>` in `docker-compose.prod.yml` with your Docker Hub
username.** For example, if your Docker Hub username is `learner123`, change:

```yaml
image: <REPLACE_USER_NAME>/hello-docker-ci:<REPLACE_COMMIT_TAG>
```

to:

```yaml
image: learner123/hello-docker-ci:<REPLACE_COMMIT_TAG>
```

Then replace `<REPLACE_COMMIT_TAG>` with the tag for your commit, such as
`sha-3f9c2ab`. Do not enter either placeholder literally.

A public image can be pulled without logging in. If you made the repository
private, log in with your Docker Hub username and access token:

```bash
docker login --username <REPLACE_USER_NAME>
```

Replace `<REPLACE_USER_NAME>` with your actual Docker Hub username; do not
enter the placeholder literally. Docker prompts for a password; paste your
Docker Hub access token, not your account password. The prompt does not
display the token as you type. This interactive method needs no environment
variable. For scripts or CI, you can pass a token that is already securely
available as an environment variable through standard input:

```powershell
$env:DOCKERHUB_TOKEN | docker login --username <REPLACE_USER_NAME> --password-stdin
```

The example assumes `DOCKERHUB_TOKEN` is set in the current PowerShell
process; you do not need to set it for the interactive login above. If you
add it through Windows Environment Variables while VS Code is open, restart
VS Code so its integrated terminal inherits the updated value. Do not pass
the token with `--password`, which can expose it in shell history or process
arguments. If login reports `unauthorized`, confirm the username is correct
and that `DOCKERHUB_TOKEN` is set in this terminal and contains a valid
Docker Hub access token. To check whether it is set without displaying the
secret, run:

```powershell
if ([string]::IsNullOrWhiteSpace($env:DOCKERHUB_TOKEN)) { "Token is not set" } else { "Token is set" }
```

Then pull and start the published image from `08-cicd-github-actions`:

```bash
cd 08-cicd-github-actions
docker compose -f docker-compose.yml -f docker-compose.prod.yml pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

These commands explicitly select the production file, so Compose pulls the
tagged image instead of using the local build configuration.

```bash
curl http://localhost:8000/
# {"message":"Hello from inside a Docker container! - 08-cicd-github-actions"}
```

## Try it: a second commit

Edit `main.js` again, commit and push. The Actions tab shows a new run, and
Docker Hub now has **two** tags: one per commit. Nothing was overwritten.

Then change a file in a *different* stage folder and push. No run starts,
because of the `paths` filter in the workflow.

## Running the app locally (optional)

Without any CI, the app runs with Compose as in earlier stages:

```bash
cd 08-cicd-github-actions
docker compose up --build
```

## Things worth noticing

- **Every commit gets its own tag.** The tag is built from the commit ID, so
  you can always trace a running image back to the exact code that made it.
  It is the stage 2 lesson (specific tags, never `latest`) applied
  automatically.
- **The runner is a fresh machine every time.** Nothing from your laptop is
  there, which is why the workflow checks out the code and logs in from
  scratch. If it builds in CI, it does not depend on your machine.
- **Use a token, not your password.** A token can be limited to the
  permissions you need and revoked without changing your password.
- **Secrets do not reach forks' pull requests.** A workflow triggered from
  someone else's fork cannot read your secrets. That is a safety feature, and
  this workflow runs on `push` for that reason.
- **`permissions: contents: read`.** The workflow is given only the access it
  needs. Keep it that way as workflows grow.
- **The workflow does not test anything yet.** It builds and pushes. Adding a
  test step before the push is the natural next improvement.

## Stop and clean up

To stop the local Compose setup, press `Ctrl+C` or run `docker compose down`.
For the published image, stop its Compose setup with:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml down
```

You can delete test tags from Docker Hub, and delete the throwaway branch
with `git push origin --delete try-ci`.
