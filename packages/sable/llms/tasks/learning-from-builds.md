# Task: learning from audits and builds

A useful lesson connects a decision to an observed consequence and says where it
stops applying. "Use bigger type" is not enough. "A display-led section lost its
hierarchy when the feature title used the compact card tier; matching the tier,
measure, and surrounding spacing restored emphasis" is a testable lesson.

## Retrieve before inventing

```bash
pnpm exec sable learn --search "motion workspace" --json
pnpm exec sable learn --show motion-needs-a-reason --json
```

The command reads packaged precedents and the current project's
`.sable/lessons/*.json`. It works offline at the installed package version and
does not require a plugin. Entries carry `appliesWhen`, `avoidWhen`, origin,
confidence, and evidence. A search match is a candidate; inspect the conditions
before applying it. Curated precedents preserve earlier observed failure mechanisms
in shipped markdown. They are not fresh tests of the current build.

## Record observed consequences as lessons

After [reviewing-a-design.md](./reviewing-a-design.md), distill zero or one new
lesson unless several independent discoveries warrant records. Search first to
avoid duplicates. Record the failed hypothesis too when it explains a boundary.

```bash
pnpm exec sable learn --template > design/lesson.json
```

Fill the template with a specific id, searchable tags, one of the listed values
for `register` and `mode`, principle,
conditions for applying and avoiding it, observed before/after change, date,
reviewer, source build, and Sable version. Evidence paths are relative to the
project root, unlike review artifacts which are relative to their review JSON.
Link distinct, existing before and after artifacts and describe what was observed.
Reference the associated design review in the source description.

```bash
pnpm exec sable learn --record design/lesson.json
pnpm exec sable learn --check
```

Run from the project root. Recording writes a new `.sable/lessons/<id>.json` with
exclusive creation; it refuses duplicate ids and never edits the installed package.
Version those files with the project and retain the linked artifacts. Package
upgrades preserve this local memory. Missing artifacts are reported as errors, not
silently ignored. The CLI does not send evidence anywhere.

All local records remain `provisional`, including a human's record. Artifact
existence validates traceability, not the reviewer's conclusion. Reuse a lesson in
a different composition or domain before treating it as broad guidance. If it
fails, preserve that counterexample in a distinct, related lesson rather than
rewriting history. Maintainers can curate repeated, scoped findings into bundled
precedents with a source record and explicit transfer boundaries.

## Turn the user's corrections into rules

Every correction the user makes is taste the agent did not have. Unwritten, the
next session makes the same mistake and the user corrects it again. Before
ending a session in which the user corrected the design more than once, collect
those corrections and propose rules. A lesson records what the agent observed;
a preference records a choice between rendered alternatives; this records what
the user told you, and only that.

Read the session from its first turn. Explicit corrections are the minority:

| Signal | Example | What to record |
|---|---|---|
| Explicit correction | "No, a soft shadow, not a border" | The rule, often with its reason |
| Silent edit | The user changed `gap-6` to `gap-3` in a file you wrote | Their value. Find these by diffing files against what you last wrote |
| Repeated nudge | "Smaller." "Still too big." "Ok." | Where they landed, not the steps |
| Revert or rejection | "Undo that"; choosing B over A; deleting what you added | What not to do. The reason is usually missing: ask |
| Confirmed unusual choice | "Yes, keep the icon outside the button" | Only when a fresh agent would plausibly do otherwise |

Skip what is not taste: functional bugs, content for one screen ("the headline
should say Pricing"), and corrections to your reading of the task.

For each one that a fresh agent would repeat on a *different* component:

1. **Generalise to the class, no further.** "The pricing card gets a shadow" is
   too narrow to help. "Never use borders" breaks fields and tables. "Raised
   surfaces (cards, popovers, menus) separate with elevation, not an edge" is
   the rule. The same correction on two components is evidence for the class.
2. **Write it plainly**, with this project's token and component names, so a fresh agent
   can follow it. "Always" and "never" are for what the user said outright; otherwise
   say what decides it and where it stops.
3. **Never invent the reason.** Use the user's own words when they gave one.
   Otherwise write your best candidate, mark it *inferred*, and get it
   confirmed. A wrong reason is worse than none: the next agent extends it to
   cases it does not fit.
4. **Check it against what is already written**: the project's instructions,
   its design notes, the preset's guidance. A rule that already exists and
   failed needs stricter wording, not a duplicate. One that contradicts the
   correction is a conflict the user settles.
5. **Prefer something that cannot be skipped.** A value belongs in the preset,
   where the theme applies it everywhere (`sable preset --check`). A banned
   pattern that can be matched in code is a project lint rule or a test. A
   sentence is the last resort; keep a one-line rule beside a check anyway, so
   the reason is written down.

Propose, then stop:

| # | You said | Rule | Why | Where |
|---|---|---|---|---|
| 1 | "no, a soft shadow, not a border" | Raised surfaces use Card's elevation, never an added edge | A solid edge looked flat and heavy | project instructions › Surfaces |
| 2 | Changed `gap-6` to `gap-3` in `SettingsForm.tsx` | Fields within one group sit at `gap-3` | *inferred:* the group should read as one block | project instructions › Spacing |

Follow it with the questions (each *inferred* reason, each unclear level), any
conflicts, and the corrections you skipped and why, so the user can overrule.
Write only what the user approves, into the project's instructions outside the
managed Sable block, or its existing design notes. Add the date and the user's
words as a comment under each rule; a later correction then shows which is
newer and what was actually said. Write for an agent that was not here: no
"as discussed", no "the card from earlier". Never record a rule the user did not
express: that is the agent's taste, and it is what they were correcting.

Reference: [Emil Kowalski's learn-taste guidance](https://github.com/emilkowalski/skills/tree/main/skills/learn-taste),
adapted as reference material, never installed or invoked. See
[third-party notices](../../THIRD_PARTY_NOTICES.md).

## Keep learning portable

Store general decisions in lessons; keep customer data, brand assets, and detailed
private audit captures in the project evidence. Distributed precedents should be
neutral and specific. A visual technique should never become a global rule just
because it worked for one dark technical page. Typography weight, square versus
round shape, accent restraint, and scroll choreography all depend on the brief.

Use the package CLI to retrieve guidance, build, inspect, and record what you learn.

## Record preferences in their own memory

`sable prefer` stores comparisons between rendered alternatives, a choice or tie,
the reason, reviewer, and personal/project/brand/task-type scope. It does not turn
a subjective choice into a correctness rule. `sable explore` creates the local
comparison interface and export. See [developing-taste.md](./developing-taste.md)
for the visual atlas, scoped retrieval, comparison workflow, and transfer tests.
Only label a record human when it reflects an actual human's stated judgment.
