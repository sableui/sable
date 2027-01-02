# Task: upgrade Sable and manage its agent setup

For a request to upgrade the package, connect a coding agent, or add the Stop
hook. A build does not need this guide. Installing Sable in an app for the first
time is [getting-started.md](./getting-started.md).

## Upgrade

```bash
pnpm exec sable upgrade --check   # is there a newer release? installs nothing
pnpm exec sable upgrade
```

In a terminal, `sable check` offers a newer release after its report. Enter or
Y installs the version shown, runs the upgrade steps below and repeats the same
check with the new CLI. N keeps the current version. Use `--no-prompt` for a
report only. JSON, pipes, Stop hooks and CI never prompt. The background
lookup runs at most daily outside CI. `SABLE_NO_UPDATE_CHECK=1` disables it.
An explicit `sable upgrade --check` always asks npm immediately.

When an agent sees the warning, tell the user what changed and offer the
upgrade. Only install with their approval.

`sable upgrade` does four things: it updates the package, prints the changelog's
breaking and migration entries between the two versions, runs `sable migrate`
(which rewrites the app code they affect and lists the uses that need a
decision), and runs the new version's `init`, which refreshes the skill entries
and the instructions block. Then:

1. Settle each use `sable migrate` listed.
2. Read the remaining changelog entries against the app's code. A change in looks
   or behaviour is in neither list. `sable upgrade --since <version>` prints them
   again.
3. Run `sable check`. It also says when a stylesheet compiled from a preset no
   longer matches it; compile it again and review both modes
   ([using-presets.md](./using-presets.md)).
4. Look at the app rendered. [auditing-an-app.md](./auditing-an-app.md),
   "Additional checks after an upgrade", covers new lint rules and drift.

If the package was updated another way, run `sable migrate --from <old version>`,
and `sable setup --agent --update` when `init` was skipped too.

## Automatic updates on GitHub

Run once in the app that uses the npm package. The app needs a committed
lockfile at the repository root.

```sh
pnpm exec sable setup --auto-update --dry-run
pnpm exec sable setup --auto-update
```

1. Review and commit `.github/workflows/sable-update.yml` to the default branch.
   Setup detects pnpm, npm, Yarn or Bun. In a workspace, run from the app
   directory and use `--root ../..` if Git cannot identify the repository root.
   The workflow checks that app. Setup preserves any existing edits.
2. In GitHub, allow Actions to create pull requests. Enable squash merging
   and auto-merge. Branch rules and required reviews still apply. When
   repository settings prevent a merge, review the PR manually.
3. For deployment workflows triggered by a push to the default branch, or
   automatic PR checks that need a separate GitHub identity, configure the
   repository secret `SABLE_UPDATE_TOKEN`. Use a fine-grained token scoped to
   this repository with Contents and Pull requests read/write permissions.
   Without it, the workflow uses GitHub's built-in token. Pushes made with
   that token do not start other Actions workflows and PR checks may require
   approval. See [GitHub's token behavior](https://docs.github.com/en/actions/concepts/security/github_token).
4. Check the commands in the verification job. The default scripts are
   `typecheck` (also accepts `type-check` or `check:types`), `test:ci` (or
   `test:run` or `test`), and `build`. Missing scripts block automatic merging.
   Adapt these commands for your app, including any visual checks you need.
5. Run **Update Sable** from the Actions tab to check now. It also runs daily
   at 06:17 UTC. Delete the workflow or disable it in Actions to opt out.

The workflow updates tracked files on a dedicated branch and opens a PR. It
installs from the proposed lockfile in a fresh job, checks the installed
version and remaining migrations, and runs Sable and the app's checks at the
proposed commit. Only a passing update without breaking notes, versioned
migrations, a major version change or missing release history qualifies for
automatic merging. Review other updates on the PR. Setup and verification run
with read-only repository permissions. Only the PR and merge jobs can write.

An app's deployment stays with its existing pipeline. To adopt a new Canvas
preset, save the exported file, validate it and regenerate its CSS as described
in [using-presets.md](./using-presets.md). Upgrading preserves the app's theme.

## The skill entries

`sable init` installs an entry file for Codex and Cursor
(`.agents/skills/sable`) and one for Claude Code (`.claude/skills/sable`). In an
app wired by hand, run `sable setup --agent` once from the project root;
`--target codex|claude|cursor|all` selects hosts and `--dry-run` previews. In a
monorepo, run it in the package that depends on Sable, with `--root` naming the
repository root.

The entries read the installed package's instructions on every task, so upgrading
the package updates the workflow. An agent without skill discovery can read
`skills/sable/SKILL.md` directly. Keep project preferences in the project's own
instructions, not in package files, which the next install replaces.

## The instructions block

Setup writes a short block into `AGENTS.md` and `CLAUDE.md`, the instructions
every task reads, so a UI request goes through the skill even when it does not
name Sable. It replaces only the text between its `<!-- sable:begin -->` and
`<!-- sable:end -->` markers. `--no-instructions` skips it.

## The Stop hook

For Claude Code, a Stop hook can run `sable check` before a task can end. Setup
prints it and writes it to `.claude/settings.json` only with `--hook`. Add it only
when the user wants it.

The hook is one plain command, for example `pnpm exec sable check --stop-hook`,
with no `cd` or `&&`, so it runs under Git Bash and PowerShell alike. `--stop-hook`
finds the project through Claude Code's `CLAUDE_PROJECT_DIR`; add `--root` for a
workspace package.
