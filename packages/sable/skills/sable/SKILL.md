---
name: sable
description: Use for any UI work in a project that depends on @sableui/react (a page, a component, styling, layout, theming, or a UI fix), even when the request does not mention Sable. Builds websites and apps from the installed Sable library, turns inspiration into reusable presets, audits and polishes existing interfaces, and fixes scoped defects. Not for unrelated backend tasks.
---

# Sable

Build the user's idea with the installed Sable library. The product brief determines
content, structure, and behavior; a preset supplies theme values and design guidance.
References inform an original direction. A reference or preset is optional.

## Route the request

These are agent skill modes, not shell commands. Use `$sable` in Codex and
`/sable` in Claude Code or Cursor; natural requests work in compatible agents.
A request that never says "Sable" ("add a pricing page", "make the header
sticky") in a project that depends on `@sableui/react` is still this skill:
route it by the rules below and build it from the library.

| Mode | Outcome |
| --- | --- |
| `build <idea> [using <preset or path>]` | Develop the brief, implement the requested product with Sable, inspect and operate it, repair observed issues, and deliver the working result. |
| `inspire <references or description>` | Study the inspiration, develop a direction, and save a previewable, editable preset. Stop before a full product build. |
| `audit <existing interface>` | Inspect existing work and report prioritized design, behavior, accessibility, and Sable-contract findings. Apply repairs only when requested. |
| `polish <target or instruction>` | Improve the current product or preset while preserving its selected direction, then verify affected states. |
| `fix <target or finding>` | Repair one scoped defect in existing Sable UI on the short path ("Fix: the short path" below), escalating to `polish` when it grows. |

`create` is an alias for `build`. A bare new-product brief means `build`; an editing
follow-up means `polish`, unless it names one defect, which is a `fix`. A request for direction only stops before implementation.
"Move this app onto Sable" (or convert, migrate, "use Sable properly") is never
a `build`: that would start the product over. Run `sable check`, show the user
the Adoption swaps in one short list, ask once which to move, then `polish` them
a screen at a time without asking again for each. The user should not need to
know the mode names; route plain requests yourself.

"Use Sable's theme", "make it look like sableui.com", "restyle this with Sable"
on an app that has its own UI is that same route, and never a palette copy.
Sable's look is its type tiers, spacing steps, control ladder and components;
the colours are the smallest part of it. An app that takes the colour tokens
and keeps its own sizes, paddings and hand-built controls looks nothing like
Sable, and none of Sable's checks can see it. So: install the package and run
`sable init`, put the app's own adjustments ("a darker background") in a preset
rather than in overrides, then run `sable check` and move the screens onto
Sable's components, the shell and the controls first. Say plainly at the start
that this replaces the app's own controls and type sizes, and ask once if the
user wanted only the colours. If they did, say what they will not get: the
spacing, the sizes and the checks. `sable docs converting-an-app` has the order.
“Show alternatives” produces bounded rendered studies and stops at comparison when
the user reserves the choice. Explore only when requested or when competing choices
materially affect the brief; do not require three designs for every build.

An explicit iOS/iPhone **app prototype** request selects the optional iOS target.
Read `sable docs building-an-ios-prototype` before composing. The rule is **Sable
first**: every screen is Sable components in the chosen preset — settings rows are
Card + CardList + Entity with Switch, forms are Form + Field + Input, search is
SearchInput, feedback is toast. `@sableui/react/ios` supplies only system chrome
(NativeApp, IosPage, IosNavbar, IosBackLink, IosIconButton, IosTabbar, IosTab,
IosSheet, NavigationStack). Never import from `konsta`; sable-lint flags it
(`native-ui-import`). `sable target ios --component <Name>` confirms a decision;
almost every component is `preserve`. Every rule below applies to the prototype.

A **tool** brief (an editor, a console, or a records workspace such as an issue
tracker, a support queue or a pipeline, "like Linear", "compact and technical")
selects the workspace register. Read `sable docs building-a-tool` before
composing; a records workspace starts from `sable pattern TrackerPage
--skeleton`. Its rail is Sidebar's own parts (SidebarGroup, SidebarAccount), its
list is one grouped DataTable, its inspector is a `Panel narrow="sheet"`, reading
tabs sit in `<Density value="comfortable">`, and "compact" in the brief means a
preset with `type-base` 13 or 14, not per-tier type overrides.

A screen that is not a desk monitor or a phone in the hand (a TV, a kiosk, a
wall display, a handheld console, a projected slide) is the same design at
another viewing distance, not a set of bigger numbers. Put `data-screen` on
`<html>`: `kiosk` (1.25), `tv` (1.5) or `presentation` (2) multiplies the type,
the spacing and the control ladder together. Never per-element multipliers,
viewport-unit font sizes or zoom. Say which screen each route is for in the
brief. `sable docs building-a-page` ("Screens at other distances") has the
table, what does not follow the scale, and what each screen changes besides
size: focus by remote, no hover, fewer things per screen.

A surface people open for fun or for a moment (a game, a party or kids' app, a
consumer feed, onboarding, a reward, a launch page) is **expressive**. Sable's
motion and colour defaults are tuned for products used all day, and followed
unchanged they leave such a surface correct and flat. Read `sable docs
building-an-expressive-surface` before composing: one staggered entrance per
screen (`Reveal`, `TextReveal`), cards that answer the pointer and focus,
numbers that roll (`NumberTicker`), a celebration on the event (`Burst`), a
palette family per category, and art (`GradientArt`, the product's own
illustrations). Its settings and account screens stay calm. Say in the brief
which surfaces are expressive.

For inspiration, extract useful visual relationships into a preset. For an audit,
evaluate the target product. A URL does not automatically mean copying its page.
An explicit reconstruction request fixes reference fidelity; preserve that scope
and document necessary departures. Current user instructions override older presets
and preferences. Infer the target from the project and conversation; ask only for
missing information that materially changes the work.

### Ask before a new build, once

A thin brief gives a generic result, and the user usually knows more than they
typed. Before a `build` or an `inspire` that starts something new, check the
request, the project and the conversation for these four. Ask only for the
ones still open, all in one message, each with two to four concrete options
and your recommended one first. Use the host's question tool when it has one.

1. **What it is, who uses it and where it is seen**: the product and the person,
   in a sentence, and the screen: phone, desk, TV, kiosk, slide (this picks
   `data-screen`).
2. **How it should feel**: calm product, dense tool, or expressive and playful
   (this picks the register and how much motion and colour).
3. **The look**: Sable's default, a named preset, the user's brand (colour,
   font, logo), or a reference to draw from. Dark, light or both.
4. **What exists already**: real content, data, illustrations and photos, or
   placeholders for now.

Then say in two or three lines what you understood and start. Do not ask when
the request already answers these, for a `fix` or `polish`, for a follow-up in
a project whose direction is set, or when the user said to just build it; do
not ask a second round. With no one to answer (an unattended run), choose,
state the assumptions at the top of the result, and go on.

## Resolve and set up the installed library

Start in the target app, not this skill's folder. Read project instructions. Resolve
`@sableui/react/registry.json` from that project's dependency context:

```sh
node -p "require.resolve('@sableui/react/registry.json')"
```

The registry's parent is the package root; read its `AGENTS.md` (`sable docs AGENTS`) and use its
`bin/sable.mjs`. In the Sable repository use `packages/sable/bin/sable.mjs` and
`packages/sable/registry.json`. Below, `sable` means this resolved CLI invoked with
the target project as its working directory. Never fetch an unrelated public
package with bare `npx sable`, or invent shell `build`, `inspire`, or `audit` commands.
If the session also has Sable's MCP tools (`search`, `get`, `docs` from
sableui.com/api/mcp), they serve the same contract. Use them only until the
package is installed, then use the CLI.

If Sable is absent, read the trusted repository or package README's install recipe
and registry `consume` block. Install from npm with the project's package
manager, for example `pnpm add @sableui/react`; no registry setup or token is
needed. Do not substitute an unrelated package with a similar name. Then run
`sable init` from the app root: it installs what is missing, wires the bundler,
CSS, fonts and `IconProvider`, installs these skill entries, and runs `sable
doctor`. Apply any snippet it prints for a file it could not change safely (a
Next.js layout, an unfamiliar config). `--dry-run` previews every change.

A project that already has a router, data layer or form library keeps it: Sable
depends on none, and its links, menus and nav take any router's link through
`render`. For a blank-slate app, start from Sable's suggested stack: React with
TypeScript on Vite, **TanStack Router** for routes and links, **TanStack Query**
for server data, **TanStack Form** when a form needs validation logic, and
**TanStack Table** once a table outgrows `DataTable` (`sable docs
tables-with-tanstack`). Say so in the brief, and use something else only when the
user or the product asks for it.

Complete setup before implementing UI. `sable init` covers these on a fresh
install and `sable doctor --fix` on an app that is already wired; confirm each
rather than redoing it:

- Match the installed package's React, React DOM, Tailwind, and Node requirements.
- Dedupe React in the bundler. Import Tailwind, then Sable's stylesheet; add the
  package `dist` glob to Tailwind `@source`, relative to the consumer stylesheet.
- Load the selected fonts through the project's font setup. Presets declare stacks;
  they do not load files.
- Icons are opt-in: wrap the app once in `<IconProvider set={reiconIconSet}>` with
  `reiconIconSet` from `@sableui/react/icons/reicon`, or pass another set. Without a
  provider every `<Icon>`, including those inside Sable components, renders nothing.
  `sable provider IconProvider` has the props and examples; `sable provider --list`
  covers the other providers (SableThemeProvider, MotionProvider, ToastProvider).
- Run `sable doctor`, repair wiring issues, and verify the app renders a real
  Sable component. Reuse an existing app server; never start duplicate instances.

`sable init` installs the discoverable entry files for Codex/Cursor and Claude
Code; in an app wired by hand, run `sable setup --agent` once from the project root. `--target codex|claude|cursor|all` selects
hosts. Setup also writes a short managed block into `AGENTS.md` and `CLAUDE.md`,
the instructions every task reads, that sends UI requests through this skill
even when they don't name it. It replaces only the text between its
`<!-- sable:begin … -->` and `<!-- sable:end -->` markers; `--no-instructions`
skips it. For Claude Code, setup also prints a Stop hook that runs `sable check`
before a task can end; it writes that hook to `.claude/settings.json` only with
`--hook`, so add it only when the user wants it. The hook is one plain command
(for example `pnpm exec sable check --stop-hook`) with no `cd` or `&&`, so it runs
under Git Bash and PowerShell alike; `sable check --stop-hook` finds the project
through Claude Code's `CLAUDE_PROJECT_DIR`, plus `--root` for a workspace package.
The entry files read this installed package's instructions on each task;
upgrading the package updates the workflow. Upgrade with `sable upgrade`: it
updates the package and runs the new version's `init`, which refreshes the entry
files and the instructions block. Only when the package was updated some other
way without `init`, run `sable setup --agent --update`. When `sable doctor` or
`sable check` warns that a newer Sable is out, tell the user what it lists and
offer `sable upgrade`. Do not upgrade unasked: a release can change how things
render, and that is theirs to accept.
After an upgrade, `sable upgrade` prints the changelog's breaking and migration
entries between the two versions (`sable upgrade --since <version>` prints them
again) and runs `sable migrate`, which rewrites the app code they affect and
lists the uses that need a decision. Settle each listed use, then read the
remaining entries against the app's code: a change in looks or behaviour is not
in either list. For an app upgraded another way, run
`sable migrate --from <old version>`. Then run `sable check`, which also
says when a stylesheet compiled from a preset no longer matches it.
Keep project-specific preferences in project instructions rather than editing
package files. Agents without skill discovery can read this file directly.

## Build with the actual Sable resources

Before UI code, run `sable manifest --json`, read `sable docs building-with-sable`,
`sable docs designing-a-surface`, and `sable docs choosing-a-component`. Read relevant
foundations through `sable docs typography|color|spacing|shape|surfaces|motion|scrolling|accessibility`.
These are the defaults for every build: when the brief does not say otherwise,
follow them without being asked.
The installed catalog and guides are authoritative for API and token names.

**Required for every build and polish:**

1. Search the installed catalog for every recognizable element or behavior:
   `sable search "<need>" --json`. Inspect the matching
   `sable component <Name> --props` and `--examples` before using it. What a
   result asks of you depends on what it is:
   - **Behaviour** (controls, fields, overlays, menus, tabs, anything with focus,
     keyboard or ARIA): always use it, never rebuild it. A native element wearing
     a component's classes, or arrow keys handled by hand, is a reinvention even
     if it uses valid tokens.
   - **Parts** (Card, Entity, AspectBox, Badge, Avatar, MediaImage, layout
     primitives): compose them freely, in whatever arrangement the design needs.
   - **References** (patterns, blocks, and compositions marked ◇ such as
     MediaTile): use one when its layout fits the brief. When it doesn't, compose
     your own from parts; that is not a gap and needs no apology. Apps on Sable
     should not all look alike.

   Search before you name anything. Before writing an app-local component or
   CSS class for a part you can recognize, search its plain name and its role:
   `sable search breadcrumb`, `sable search "top bar"`, `sable search "property
   row"`. Parts count: `PropertyRow`, `WorkspaceBar` and `CollapsibleIndicator`
   are listed by name and `sable component <Part>` answers with the entry that
   documents them. A disagreement with what you found (a height, a size, where a
   heading sits) is answered by the part's variant or prop, or reported as a
   missing variant; it is never a reason to rebuild the part. Check icon names
   with `sable icon <name>` before using them: an unknown name draws nothing.
2. Resolve styling in this order: Sable component/variant, Sable utility or recipe,
   semantic token, then app-owned CSS for a genuinely uncovered need. Colour
   beyond the roles (tags, avatars, labels, legends) comes from the generated
   palette, which follows the theme: a family as a component's tone
   (`<Badge tone="teal">`) or the pairs `bg-blue-100 text-blue-800`; never hex or
   a theme's own ramp (`sable token palette`). How much colour a screen carries
   and where it goes is `sable docs color`: mostly neutral, one brand colour on
   what the view is for, red and green for status only. Retrieve
   `sable utility <name>` and `sable token <group>` rather than guessing names.
   Use paired typography, spacing steps, density/control ladders, relative surfaces,
   concentric geometry, scroll policies, and supported motion recipes.
3. Inspect a relevant `sable pattern <Name> --skeleton` and layout contracts when
   composing a page. Reuse a pattern when its information architecture fits;
   otherwise compose an original layout from Sable primitives. Do not force a
   dashboard or marketing shell onto a different product brief. Structure: one
   direction is `Stack`/`Row` (flex); content that lines up across rows and
   columns is `Grid`/`Columns`; width is a `Region`. Measure vertical space in
   baseline steps (`sable docs spacing`): `Stack`/`Row`/`Grid` gap numbers, even
   Tailwind steps between blocks, paired type tiers. It is a rhythm to keep, not
   a grid to force: never pad or nudge components to pin text to lines.
4. Put identity in app-owned theme tokens, composition, and assets. Component
   `className` is for layout; fill, edges, corners, ink, and interaction appearance
   come from supported variants. Do not override controls to imitate a reference.
   Entity rows use `CardList`; edge-to-edge tables use `CardContent flush`.
5. When the catalog has no fit, document the search, missing capability, and owner.
   In the Sable monorepo, follow `CONTRIBUTING.md`, add the library capability, then
   consume it. In another app, implement only genuinely app-specific structure;
   report a missing library hook. Do not modify installed package files or build
   parallel controls as a shortcut. Preserve existing non-Sable work unless a
   migration was requested, but don't leave it unmentioned: when `sable check`
   reports adoption `none` or `low`, ask the user (see "Adoption" below).

## Develop or use a preset

Save a short brief in the project's existing design location. It covers:

- **Audience, primary task, content and constraints.**
- **Selected identity**, and the meaningful states to design.
- **Each route's width**: a Region `max`, or fluid, and why, chosen by what the
  person does there (`sable docs building-a-page`).
- **Each route's column structure**: which content spans which of the 12 columns
  at which breakpoint, or "one measure, no columns". A grid is a choice per
  route, not a requirement; stating it is.
- **Signature surfaces**: the one to three places the product's identity lives
  (a shop's product card and search, a music app's player and album tile).
  Design those from the brief's direction first, composing Sable's parts and
  behaviour; take a Sable reference for one only when it already matches that
  direction. Everything else (forms, settings, menus, tables) takes Sable's
  defaults.

Label invented sample content. A supplied preset is an explicit input: read its
exact record and revision, validate it through `sable preset --check <path>
--json`, and read `sable docs using-presets`. Preserve its tokens and guidance
unless the user requests a change or the new task requires a documented
adaptation.

A preset pasted or supplied for a project that already has an app (for example
from Canvas's “Copy for agent”) is a request to restyle that app, so it is
`polish`: save and check it, then apply it. Generate its CSS, load its fonts,
make it SableThemeProvider's default theme and mode in place of the old one, run
the build and the finish checklist, and look at it rendered. Don't stop at a saved
file plus a list of wiring steps for the user. Stop after saving only when the
user says so or the project has no app yet.

Ship both colour modes unless the brief rules one out. App colours go in a
preset with light and dark values (`sable preset --template`, then `sable
preset --css`), never as light-only overrides on `:root`: those leave dark mode
as Sable's palette under the app's accents. Mount `ThemeSwitcher` under
`SableThemeProvider` (a settings menu, the sidebar footer) so the user can
switch modes and review both. A one-mode brief pins that mode
(`defaultPreference`) and says so in the brief.

Without a preset, develop an appropriate direction from the brief. Use the bundled
presets as starting points or create original app-owned tokens. When the project has
its own visual atlas, retrieve references with `sable atlas --search "<problem>"
--contrast --limit 3 --json` and `--show <id>`, and actually view returned images;
the package ships none, so otherwise work from the user's references. Retrieve applicable lessons with
`sable learn --search "<problem>" --json`. Optional preference retrieval uses an
explicit scope and distinguishes human choices from agent observations. Empty
memory is valid; opening tools or completing a build does not supply human taste.

For `inspire`, read `sable docs creating-a-preset`. Inspect supplied references with
available browser/image/design tools. Distinguish measured, estimated, derived,
and user-edited decisions; do not claim a screenshot proves animation timing or
hidden behavior. Record transferable typography, surfaces, spacing, imagery, and
motion principles. The user's future product determines its own layout and content.
Save a versioned preset in `.sable/presets/<id>.json`, validate it, and provide a
Sable-component preview or import it into Canvas. Stop at the preset.

Canvas can import and download the same preset format. A downloaded file must be
placed in the target project before the agent can read it; a browser export does
not itself write into that project. Use `sable preset --css <path>` to generate
scoped CSS, load fonts, and apply the preset ID with Sable's theme APIs. Never
register a personal preset as a bundled library theme just to build one app.

When alternatives matter, keep content and primary behavior fixed, vary meaningful
composition and another relevant dimension, and inspect desktop/mobile/interaction
states. `sable explore` supports three to six evidence-bound directions; a smaller
comparison can be delivered directly. Respect a reserved user choice; otherwise
make and identify an agent selection and continue the authorized build.

When imagery or fonts carry the direction, read `sable docs creating-design-assets`.
Produce or obtain actual assets within authorization, verify loading and responsive
crops, and retain source/readiness notes. Atlas images are reference evidence, not
product assets. A palette alone does not establish a finished design.

## Fix: the short path

A `fix` is a scoped change to UI that already uses Sable: a wrong prop or variant,
a lint or doctor finding, a broken state, one control swapped for the right one.
It needs this section and the CLI from "Resolve and set up the installed library";
skip the manifest, the design guides, the preset work, and the finish checklist.

1. Read only what the change touches: `sable component <Name> --props`, the
   example you need (`sable search "<need>"` finds it), `sable token <group>` or
   `sable utility <name>` for a styling question, and `sable docs <foundation>`
   only when the fix is about type, spacing, motion, or accessibility.
2. Change the smallest amount of code that fixes it. A defect inside a Sable
   component is patched, not restyled (see the end of this file).
3. Run `sable check <changed paths>` and the project's own build and type checks,
   then look at the affected state rendered, in every colour mode the app ships.

Escalate to `polish` and its finish checklist when the change moves layout or
hierarchy, touches a signature surface, spans more than one screen or flow, or
the check turns up more than the fix. Say that you escalated, and why.

## Finish checklist — before you call any build or polish done

1. Run `sable check <source paths>` (default `src`). It runs `sable doctor`,
   `sable lint`, and `sable grade` and exits 1 if any fails. Repair the findings
   instead of suppressing them, then run it again until it passes. Act on its
   notes too: they don't fail the check but name real work, such as trimming the
   CSS to the components the app imports (`sable sources`), an Adoption block
   listing app-built components Sable already ships, which you put to the user
   (see "Adoption" under Verify and deliver), a Rebuilt parts block (elements
   and app CSS standing in for a part, or reaching into one), and a colour-modes
   warning, which you fix rather than explain. Also run the
   project's own build and type checks.
2. Review the rendered design: `sable docs reviewing-a-design`. Capture desktop and
   mobile in every promised colour mode, and judge brief fit, composition,
   hierarchy, rhythm, colour use, and imagery. Run `sable inspect <url>
   --captures .sable/review` on each route (`--mode both` when the product
   ships light and dark): it measures what lint cannot see (line length,
   centred paragraphs, orphaned headings, hung quotes, shared baselines, faint
   frames and dividers, colour share, how many font sizes and control heights
   one screen uses, text that runs out of its box), reports suggestions, and saves the
   captures a visual review needs: each width full page, greyscale, and the
   focus ring. Fix every suggestion the brief did not ask for. Then the
   captures are judged against `sable docs craft-review`, one written
   observation per line under "Judged on the rendered screen", each naming
   the capture it comes from. You built the page, so you will see what you
   meant: when you can start a subagent, give it only the capture files and
   that checklist, not your brief or your reasoning, and act on what it
   reports. Without one, do the pass yourself and say so. No Sable command
   scores taste; passing lint and the contract grade says nothing about how
   the screen looks, and the delivery must not imply it does. Report which
   captures were judged, by whom, and what was not looked at.
3. Walk the journey: `sable docs reviewing-a-journey`. Operate the primary task and
   its recovery path with keyboard and touch through loading, empty, error, and
   success states.
4. Break it with real data: `sable docs testing-with-real-data`. For every
   value the surface renders, try the realistic worst case (the long and the
   two-letter name, the missing field, a count of one, the empty and the huge
   list) at its real container width.
5. Watch it load: `sable docs layout-stability`. On a slow, cold load and
   through its updates, nothing moves that the person did not move.
6. Review the motion: `sable docs reviewing-motion`. Observe playback and
   interruption for anything that moves, and name what should not move at all.
7. Check reduced motion: with `prefers-reduced-motion` (or MotionProvider
   `"reduced"`), state still changes and nothing keeps moving.
8. Write the reuse inventory: the Sable components, parts, utilities, and token
   groups used, and every app-owned UI or CSS addition with the catalog search
   that justified it. Start from the app-owned surfaces and rebuilt parts
   `sable check` lists, which are notes, not failures: for each, write one line saying you used the
   Sable part named beside it or kept your own, and why ("composed our own
   product tile from AspectBox + Badge: the brief wants the price over the
   photo"). Keeping your own layout is fine. Behaviour still comes from Sable.
   A part Sable lacks is recorded, not only described: `sable gap "<need>"
   --search "<query>" --missing "<smallest addition>" --stand-in <file>`. The
   record stays in `.sable/gaps.json` after this session ends.
9. Record what you learned: `sable docs learning-from-builds`. Keep conditional
   lessons with evidence; never fabricate human approval or preference records.
   When the user corrected the design more than once this session, propose
   those corrections as rules, each with its reason, and write the ones they
   approve into the project's instructions.

Steps 2–9 are what no tool can verify; `sable check` prints them after its
results, plus any step its notes call for. A passing check is a contract result, not design approval.

## Verify and deliver

For animation decisions, retrieve `sable docs choosing-motion`; for rendering
costs, `sable docs motion-performance`; for reversal and cancellation,
`sable docs motion-interruption`. These contextual guides supplement the current
component contracts. Measure performance claims and operate interrupted states;
a source scan cannot establish smoothness or frame rate.

For `audit`, read `sable docs auditing-an-app`; report by default and distinguish
contract violations, design judgments, intentional choices, and verified library
gaps. A visual-only review leaves code and unobserved behavior untested. For
`polish`, reuse the existing direction and inspect the affected product or preset.

**Adoption.** An app can be wired for Sable and barely use it: an earlier agent
never loaded this skill and wrote its own Modal, Button and Tabs on Sable's
tokens. `sable check` reports it under Adoption (`sable grade --json` →
`adoption`): how many UI files compose Sable, the app-built components Sable
already ships (behaviour first), and the app's `foundation`. When the level is
`none` or `low`, during any mode, ask the user before moving working screens, with
the host's question tool if it has one. Show the swaps and what each gains
("your Modal has no focus trap or Esc; Sable's Dialog has both"). Recommend the
move plainly when the foundation is `ad-hoc`; offer it gently when the app has
its `own` primitives; ask whether Sable replaces another `library` or only covers
new work. Record the answer in the project's instructions, outside the Sable
block, so the next task doesn't ask again. `sable docs auditing-an-app` has the
full guide.

**Craft and the user's direction.** Sable's foundations are the default, not a
veto. When the user gives explicit direction, an example or a reference that
departs from a foundation rule (a centred paragraph, a coloured heading, a wide
text column, their brand's black page), build what they asked for. Do not
quietly correct it toward the rule, and do not drop the rule silently either:

1. Build it their way.
2. Record each departure so it is not raised again: `sable inspect --accept
   <check> --reason "<whose direction, in a sentence>"`. For a rule with no
   check, note it in the brief.
3. When you deliver, after saying what you built, add one short list: "Built to
   your direction. Places where Sable's foundations would do it differently, if
   you want them". Each line says what was built, that it follows their
   direction, and what the rule would do. At most five, only what a person
   would notice. Offer; never apply without a yes.

With no direction on a point, there is nothing to report: follow the rule.
`sable docs craft-review` has the wording and the full list.

Every build and polish ends with the finish checklist above. Notes on it:

- `sable check` gives one combined result; while iterating, `sable lint <paths> --json`,
  `sable doctor`, and `sable grade <paths>` run the parts separately.
- `label-contrast` is Sable's opinion on a user's colour: offer its suggested pair,
  and when the user chose the pair deliberately, keep it with a reasoned disable or
  preset `exceptions` entry.
- Besides the review guides, check font loading and focus in the rendered app.
- In the reuse inventory, ordinary semantic content and domain logic are
  app-owned; a recognizable control or surface must use its library
  implementation. Explain any uncovered capability with the catalog search and
  the smallest necessary addition, and include the inventory with the build's
  evidence so conformance is reviewable.

Iterate on observed defects and recapture changed states. A defect inside a Sable
component is patched, not restyled: `sable patch <Component> --reason … --repro …`,
then the package manager's patch (`sable docs patching-a-component`). When `sable
doctor` fails on a patch after an upgrade, re-run its repro on Sable's own files
and keep or drop it. When it warns that a recorded gap may now be covered, try
the part it names: `sable gap <id> --close --with <Name>`, or `--keep`. Contract checks cannot judge beauty. Deliver the result, the preset/revision used, the checks performed,
and material limitations.
