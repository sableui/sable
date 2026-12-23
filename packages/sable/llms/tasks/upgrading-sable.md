# Task: upgrade Sable and manage its agent setup

For a request to upgrade the package, connect a coding agent, or add the Stop
hook. A build does not need this guide. Installing Sable in an app for the first
time is [getting-started.md](./getting-started.md).

## Upgrade

```bash
pnpm exec sable upgrade --check   # is there a newer release? installs nothing
pnpm exec sable upgrade
```

When `sable doctor` or `sable check` warns that a newer Sable is out, tell the
user what it lists and offer the upgrade. Do not upgrade unasked: a release can
change how things render, and that is theirs to accept.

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
