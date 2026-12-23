# Task: build an idea with Sable

Start with the product the user wants: a portfolio, shop, booking service, app,
or another concrete task. A preset supplies visual decisions; the brief supplies
content, information architecture, and behavior. Inspiration is optional.

## One workflow

1. Install and wire Sable using [getting-started.md](./getting-started.md).
   `sable init` connects the package-owned skill; in an app wired by hand, run
   `pnpm exec sable setup --agent`. An empty project takes the suggested stack in
   that guide: say so in the brief, and use something else only when the user or the
   product asks for it.
2. Choose a bundled preset, customize one in Canvas, or use `inspire` to develop
   an original preset from references. See [creating-a-preset.md](./creating-a-preset.md).
   Starting directly from an idea is equally valid. To steer the look yourself,
   fill in the creative brief first (`sable brief --template`, saved as
   `design/brief.md`): [writing-a-creative-brief.md](./writing-a-creative-brief.md).
3. Put a downloaded preset in `.sable/presets/<id>.json` in the target project.
   Ask the agent to build your idea using that exact file. Read
   [using-presets.md](./using-presets.md) for validation, CSS, and fonts.
4. Build from Sable's installed components, patterns, utilities, and tokens.
   Inspect and operate the real result, then repair observed problems.

Examples in Codex:

```text
$sable build a portfolio for a furniture designer
$sable inspire these references into a warm, compact shop preset
$sable build a ceramics shop using .sable/presets/clay.json
$sable audit our checkout and report prioritized findings
$sable polish our checkout and repair the reported issues
$sable fix the settings dialog's footer buttons
```

Claude Code and Cursor use `/sable` with the same modes. `create` is a `build`
alias. These are agent instructions; the shell CLI serves catalog resources and
validates records. Other agents can read the package's `skills/sable/SKILL.md`.

`inspire` produces a preset and component preview. `audit` evaluates an existing
interface and reports by default. `fix` repairs one scoped defect: it reads only the
contracts the change touches and finishes with `sable check` on the changed files
and a look at the affected state, escalating to `polish` when the change grows. A reference URL does not request a cloned site.
An explicit reconstruction request does fix fidelity to the reference: keep that
scope and note each departure you had to make. The user's current instructions
override an older preset or recorded preference.
Develop alternative rendered directions when requested or when a consequential
choice needs comparison. A three-design comparison is not a mandatory build step.

## Required library use

The installed catalog and guides are authoritative for API and token names; the
package's `AGENTS.md` has every code rule with its lint id. Search
for each recognizable element with `sable search "<need>" --json`; inspect the
matching `component <Name> --props` and `--examples` before implementation.
Use Sable's composed anatomy and supported variants. A hand-built button, field,
menu, dialog, table, or card that imitates a shipped component violates the contract.
A native element wearing a component's classes, or arrow keys handled by hand, is
the same violation even when every token is valid.
That binds behaviour and parts, not layouts. Search a part by its plain name and
its role before writing a class or component for it (`sable search breadcrumb`,
`sable search "top bar"`); exported parts such as `PropertyRow` and `WorkspaceBar`
are listed by name, and `sable component <Part>` answers with their entry. When a
part's look or size disagrees with the design, use its variant or prop, or report
the missing variant; never rebuild it. `sable icon <name>` says whether an icon
exists; an unknown name draws nothing. Results marked ◇ (patterns, blocks,
and compositions such as MediaTile) are references: use one when its layout fits
the brief, otherwise compose your own from Sable's parts. That is not a gap and
needs no apology. Do not force a dashboard or marketing shell onto a different
product brief. The brief's signature
surfaces, where the product's identity lives, are designed from its direction.

Resolve styling through component variants, documented utilities/recipes, then
semantic tokens. Retrieve `sable utility <name>` and `sable token <group>` rather
than guessing names. Identity goes in theme tokens, composition and assets: fill,
edges, corners, ink and interaction states come from supported variants, so do not
override a control to imitate a reference. App-owned CSS handles uncovered content and composition; it
does not replace component appearance or behavior. Inspect a relevant pattern's
skeleton; compose an original layout if its structure does not fit the brief.
Read [choosing-a-component.md](./choosing-a-component.md) and
[designing-a-surface.md](./designing-a-surface.md).

## Design is the baseline

Correct components do not make a good design. Before composing, set a
direction ([setting-a-direction.md](./setting-a-direction.md)): what each
screen is for and what leads, type, colour, density, the product's own device
and material. With a person there, ask first and propose the direction; with
their designs, a brand or a reference, read those first. Then build the way
strong screens of that kind are built ([designing-an-app.md](./designing-an-app.md),
[building-a-marketing-site.md](./building-a-marketing-site.md)). A pattern or
block is a reference for anatomy, never the design. After rendering, judge it
with [design-critique.md](./design-critique.md); a verdict of tidy and
interchangeable sends the build back to its direction, not to a list of
defect fixes.

For a real library gap, record it with `sable gap "<need>" --search "<query>"
--missing "<smallest addition>" --stand-in <file>`: the search that came back
short, what is missing, and where the stand-in lives (`sable docs
extending-a-component`). In the Sable repository, add the capability to the
package under `CONTRIBUTING.md` before consuming it. In another project, keep
the record, send `sable gap --report` upstream, and preserve the package;
implement genuinely app-specific structure without creating parallel controls.

## Finish the working product

Run `sable check <source paths>` (doctor, lint and grade) and the project's
build/type checks. While iterating, `sable lint <paths> --json`, `sable doctor` and
`sable grade <paths>` run the parts separately. Answer each Rebuilt parts note in the reuse inventory, and fix
a colour-modes warning: app colours live in a preset with both modes, and a
`ThemeSwitcher` under `SableThemeProvider` lets the user review each. Inspect desktop/mobile layouts, operate the primary task and recovery
path, and check keyboard focus, fonts, reduced motion, and meaningful states.
Use [reviewing-a-design.md](./reviewing-a-design.md),
[reviewing-a-journey.md](./reviewing-a-journey.md), and
[reviewing-motion.md](./reviewing-motion.md) as applicable. A surface that
renders data it does not own is also run against that data's realistic worst
case ([testing-with-real-data.md](./testing-with-real-data.md)) and watched on a
slow, cold load ([layout-stability.md](./layout-stability.md)).

The foundations (`sable docs typography`, `color`, `spacing`, `shape`,
`surfaces`, `motion`, `scrolling`, `accessibility`) are the default for every
build: follow them without being asked. `sable inspect <url>` measures the
rendered page against the ones lint cannot see and reports suggestions; `sable
docs craft-review` lists the rest. Where the user's direction, example or
reference departs from a rule, build it their way, record it (`sable inspect
--accept <check> --reason "..."`; for a rule with no check, note it in the brief),
and tell them when you deliver: what you
built, that it follows their direction, and what the foundation would do
instead. Offer the alternative; never apply it without a yes. With no direction on
a point, follow the rule and report nothing.

Passing static checks does not establish visual quality, and a clean `sable
inspect` is not approval. Judge composition, hierarchy, character and brief
fit in the rendered product with [design-critique.md](./design-critique.md). Deliver the
working result, preset/revision used, checks, and any material limitations.
Include a reuse inventory: imported Sable components and parts, retrieved token
groups/utilities, and the reason for each app-owned UI/CSS addition. Inspect source
ownership; valid classes on a hand-built control still violate the contract.
Ordinary semantic content and domain logic are app-owned; a recognizable control or
surface uses its library implementation. Explain an uncovered capability with the
catalog search and the smallest addition it needs, and keep the inventory with the
build's evidence so someone else can check it.

## When nobody types /sable

A skill loads only when a request names it or the agent decides it fits. Setup
therefore writes a short managed block into `AGENTS.md` (Codex, Cursor) and
`CLAUDE.md` (Claude Code), the files an agent reads on every task, so a plain
"add a pricing page" still goes through the skill. Only the text between its
`<!-- sable:begin -->` and `<!-- sable:end -->` markers is Sable's.

## Move an existing app onto Sable

`sable check` reports adoption: how many UI files compose Sable, and which
app-built components do by hand what a Sable component already does. It is never
a failure. When adoption is low, show the user the swaps and what each gains,
ask once, then move them a screen at a time with `polish`. "Move this app onto
Sable" is never a `build`. [auditing-an-app.md](./auditing-an-app.md) has the
full guide.

## Commands, the Stop hook and MCP

- The CLI that ships with the package answers every lookup offline at the
  installed version: `pnpm exec sable manifest` lists the commands; `init`,
  `upgrade`, `doctor`, `check`, `lint`, `grade`, `search`, `component`, `docs`,
  `sources`, `patch`, `preset` and `setup` are the ones a project meets first.
- `sable manifest --json` is the whole command surface. `sable provider --list`
  covers the providers (IconProvider, SableThemeProvider, MotionProvider,
  ToastProvider); `sable provider IconProvider` has its props and examples.
- [upgrading-sable.md](./upgrading-sable.md) covers upgrades, the skill entries and
  the hook in full.
- In Claude Code, `pnpm exec sable setup --agent --hook` adds a Stop hook that
  runs `sable check` before a task can end; `sable init` offers it in a terminal.
- `pnpm exec sable upgrade` updates the package and refreshes the skill entries
  and the instructions block together. It then prints the changelog's breaking
  and migration entries between the two versions (`sable upgrade --since
  <version>` prints them on demand) and runs `sable migrate`, which rewrites the
  app code they affect and lists the uses that need a decision.
- Before the package is installed, the hosted MCP server at
  `https://www.sableui.com/api/mcp` answers the same lookups through `search`,
  `get` and `docs`. Once Sable is installed, use the CLI.
