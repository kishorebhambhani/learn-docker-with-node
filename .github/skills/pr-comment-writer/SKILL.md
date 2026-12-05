---
name: pr-comment-writer
description: Create or refresh the repository-template-compliant pr-comment.md from the GitHub remote comparison. Use when asked to draft a PR description or when /pr-comment-writer is invoked.
user-invocable: true
---

# Writing a PR description file

When asked to prepare a PR description:

1. Determine the repository, intended PR head, and base branch. Prefer the target supplied by the user or an existing PR; otherwise use GitHub's repository metadata and default branch (for example, `gh repo view --json nameWithOwner,defaultBranchRef`).
2. Compare the branches using GitHub as the source of truth, without running `git fetch`. For an existing PR, use `gh pr diff`. Before a PR exists, verify that both branches are on GitHub and use the GitHub compare endpoint, such as `gh api repos/{owner}/{repo}/compare/{base}...{head}`. Inspect the returned base/head, comparison status, changed-file list, and patches.
3. If the head branch or any intended commits are not pushed, explain that the online comparison cannot include them. Ask the user to push the branch or get permission to use a local diff; do not silently substitute a local or potentially stale comparison.
4. Inspect the repository's PR template, including `.github/pull_request_template.md` and `.github/PULL_REQUEST_TEMPLATE/`. Review changed files and relevant documentation to describe the actual behavior and scope. Flag unrelated files present in the branch instead of silently omitting them.
5. Inspect documented test commands and available test scripts. Run relevant checks when feasible, then report each exact command and its actual result. Clearly distinguish local checks from CI, deployment, or publishing that did not run.
6. Treat `pr-comment.md` as the single draft for the selected base/head branch pair. If it already exists, read it first, then replace its full contents with a fresh draft for the selected comparison; do not append to it or carry over details from another branch or PR. If the intended base/head is unclear, ask before overwriting. Always use exactly `pr-comment.md` at the repository root, never a numbered alternative such as `pr-comment1.md`. Follow the repository template's exact heading order, preserve its comments and checklist items, and replace placeholders with accurate content. Match any PR-description example supplied by the user where it fits the template.
7. Verify that `pr-comment.md` exists after writing it and link the file in the response.
8. Do not claim tests, CI runs, image publishing, or other outcomes that were not verified.
9. Do not create or submit the PR unless the user explicitly asks. Keep unrelated source changes untouched.
