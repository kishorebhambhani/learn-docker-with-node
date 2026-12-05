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
repository**, so this stage is split in two:

| Location | What it holds |
|---|---|
| [`.github/workflows/08-docker-publish.yml`](../.github/workflows/08-docker-publish.yml) | The workflow - the new idea |
| `08-cicd-github-actions/` (this folder) | The app, the Dockerfile and this README |

This is the one stage that can't be fully self-contained, because the
workflow has to sit where GitHub looks for it.

## What the workflow does

| Step | Same as doing this by hand |
|---|---|
| Check out the code | `git clone` on a brand-new machine |
| Work out the image tag | choosing a version tag, as in stage 2 |
| Log in to Docker Hub | `docker login` |
| Build and push | `docker build`, `docker tag`, `docker push` |

It runs on a push to **any branch**, but only when files in this folder (or
the workflow file itself) change. Each commit produces its own tag, such as
`sha-3f9c2ab`.

## Prerequisites

- **Docker Desktop** - needed only for the optional local run and the final
  pull-and-run check.
- A **GitHub** repository containing this code. Fork
  [learn-docker-with-node](https://github.com/kishorebhambhani/learn-docker-with-node)
  or push the folders to your own repo. Workflows run in *your* repository,
  not in the original.
- A free [Docker Hub](https://hub.docker.com/) account, as in stage 2.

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

## How to test: push a branch

Use a throwaway branch so you can experiment freely:

```bash
git switch -c try-ci

# Change the message in 08-cicd-github-actions/main.js, then:
git add .
git commit -m "Try the CI workflow"
git push -u origin try-ci
```

Now open the **Actions** tab of your repository. A run named
**08 - Build and push to Docker Hub** starts within seconds. Open it and
watch the steps run one by one. A green tick means the image was pushed.

Check the result on Docker Hub: the `hello-docker-ci` repository now has a
tag like `sha-3f9c2ab`. To find the tag for your commit:

```bash
git log -1 --format=%h
```

Pull and run what the robot built - no source code or build needed:

```bash
docker run -p 8000:8000 yourusername/hello-docker-ci:sha-<your-commit-id>
```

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

If you ran a container in the foreground, press `Ctrl+C`; otherwise:

```bash
docker ps -a
docker stop <container_id_or_name>
docker rm <container_id_or_name>
```

You can delete test tags from Docker Hub, and delete the throwaway branch
with `git push origin --delete try-ci`.

## What's next

[`09-azure-acr`](../09-azure-acr) - the same registry idea, but a **private**
registry in Azure, and a workflow that signs in to Azure without storing any
password in GitHub.
