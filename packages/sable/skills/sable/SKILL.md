---
name: sable
description: Use for any UI work in a project that depends on @sableui/react (a page, a component, styling, layout, theming, or a UI fix), even when the request does not mention Sable. Builds websites and apps from the installed Sable library, turns inspiration into reusable presets, audits and polishes existing interfaces, proposes features worth adding, and fixes scoped defects. Not for unrelated backend tasks.
---

# Sable

Build the user's idea with the installed Sable library. The brief decides content
and behavior, the direction decides the look, Sable supplies components, tokens and
checks. Where a guide's default disagrees with the person's brief or the direction they
picked, theirs wins, in every guide; "Deliver" says how to record it.

Read guides a part at a time, at the step that needs them: read whole, they filled the
context of every test build. `sable docs <name> --detail brief` prints a guide's
**core** and when to read each later section; `--section "<heading>"` prints that
section. A guide named here means its core; a name in quotes is a section.

## UI copy

- **Cut redundant text first.** Omit copy that repeats a heading, field label,
  or button. Keep details people need to choose, understand a consequence, or
  recover from an error.
- **Use plain language.** Use words familiar to the people doing the task.
  Name the action on a button. When something goes wrong, say what happened
  and what the person can do next.

## Route the request

These are agent modes, not shell commands. Route plain requests yourself; the user
need not know them.

| Mode | Outcome |
| --- | --- |
| `build <idea> [using <preset>]` | Develop the brief, build, finish, judge, deliver it working. Alias: `create`. |
| `inspire <references>` | Save a previewable preset (`creating-a-preset`). Stop before a product build. |
| `audit <interface>` | Report prioritized findings (`auditing-an-app`). Repair only when asked. |
| `polish <target>` | Improve what exists, keep its direction, verify the affected states. |
| `fix <target or finding>` | Repair one scoped defect on the short path below. |
| `explore <product or area>` | Propose what it could do next: gaps in the basics, what the category expects, two or three ideas to try (`scoping-a-product`). Build only what the user picks. |

A new-product brief is a `build`; a follow-up edit is a `polish`, or a `fix` when it
names one defect. Asked for a direction only, stop before implementation.

| When the request is | Read first (the core) |
| --- | --- |
| "Move this app onto Sable", "use Sable's theme or look" | `converting-an-app`. Never a `build` or a palette copy: show the `sable check` swaps, ask once, `polish` a screen at a time. |
| A tool: editor, console, tracker, queue, "like Linear" | `building-a-tool`. "Compact" is row height and register, not a lower `type-base`. |
| A TV, kiosk, wall, handheld console or slide | `building-a-page`, "Screens at other distances". `data-screen` on `<html>`, never sizes scaled one by one. |
| Opened for fun or a moment: game, kids, feed, onboarding, launch | `building-an-expressive-surface`. Name those surfaces in the brief. |
| Explicitly an iOS app prototype | `building-an-ios-prototype`, whole. Sable on every screen, never `konsta`. |
| A supplied preset | `using-presets`. If the app exists, apply and render it (`polish`). |
| "Show alternatives" | `setting-a-direction`, "Show three directions". Stop at the comparison. |
| "What next?", "any ideas?", "what is missing?", "how does this compare to X?" | `explore` (`scoping-a-product`). |
| "What can you do?", "what can Sable do?" | List the modes above in plain words, each with an example request about their product. |
| Upgrade, agent setup, Stop hook | `upgrading-sable` |

## Start with a conversation

Before a `build`, an `inspire`, or a
`polish` whose complaint is the look, find out which of these the request is. Read
the request, the project (`design/brief.md` first) and the conversation; ask only
for what is open.

| The user has | Then |
| --- | --- |
| A filled brief at `design/brief.md` | Their answers, and anything marked "Picked", are fixed input. Build to them, fill only the blanks, and say where you had to interpret (`writing-a-creative-brief`, "How the builder applies"). Skip the questions it answers. Anything marked "Proposed" was the builder's and may change. |
| An idea and little else | Ask the questions below, show three directions, build the one they pick. |
| Their own designs (a Figma file, screenshots, a mockup folder) | Read them first: a Figma link with the Figma tools, images by viewing them. Their direction is fixed; confirm what is open. Build to the design, not toward Sable's defaults. |
| A brand (colours, fonts, a logo, an existing site) | The brand fixes colour and type; directions cover only what it leaves open. |
| Images, art direction, or a reference ("like Linear", a URL) | Study what they make possible in layout and treatment, not only colour (`setting-a-direction`, "Study what was supplied"). Say what you will take and leave. |
| A build they are unhappy with | This is `polish`, not a new build. Run the critique (`sable docs design-critique`) on what exists, say what you found, agree what changes and what stays. |

For a new product, ask in one message, each question with two to four concrete
options and your recommendation first. Use the host's question tool when it
has one.

1. **The product and the person.** What it is, who uses it, how often, and
   on what screen: phone, desk, TV, kiosk, slide (this picks `data-screen`).
2. **What matters most.** The one thing a person opens it to do or see. This
   decides what leads on the main screen.
3. **The company it keeps.** Two or three products or sites they admire for
   this, and what about each. Offer candidates that fit the product.
4. **The feel.** Calm product, dense tool, or expressive and playful; light,
   dark or both; anything it must not look like.
5. **What exists.** A brand, a design file, real content, data, photography,
   or placeholders for now.
6. **How far to take it.** Review rounds before they see it (`design-critique`,
   "How many rounds"): a quick draft (1), standard (3) or thorough (up to 7),
   each with the time it adds, and your recommendation.

When the look is open, end the same message with how to set it, in plain words:

> 1. **See three directions and pick (recommended).** I build your main screen three
>    different ways and you choose or mix. In the one build we timed it took about 17
>    minutes before the rest began; going straight to one was quicker and came out
>    safer.
> 2. **Write the creative brief,** alone or with me, if you already know what you want.
>    About a page; I'll save a blank one at `design/brief.md` (`sable brief --template`).
> 3. **Leave it to me.** I pick one, say which and why, and carry on.

Then **propose the scope** (`scoping-a-product`): what the product must do, including
the moments usually forgotten (onboarding, first run, failure, leaving), what the best
in its category do, and two or three ideas of your own, each with your recommendation.

Then **show the directions** (`setting-a-direction`, "Show three directions") and wait
for the pick. They are the first screens you write, so do "Set up" and read what "Build"
steps 1 and 2 name first. After the pick, and before the second screen, write
`design/brief.md` (`writing-a-creative-brief`, "Record the pick"). It is the one brief:
their words, the pick, blanks marked "Proposed: ...", your part below.

Skip the choice when a brief, a design or a preset settles the look, for a `fix`, a
small or scoped task, a follow-up in a project whose direction is set, or when the user
said to just build it. Do not ask what the request already answers. With no one to
answer, pick one direction, derive the rest from the product, and state both when you
deliver. "Sable's default look" is never a direction.

## Set up

Read the project's instructions. From the target app, resolve the package:

```sh
node -p "require.resolve('@sableui/react/registry.json')"
```

`sable` here means `bin/sable.mjs` beside that file, run from the app (`pnpm exec
sable`). Never run a bare `npx sable`: it fetches an unrelated package. If Sable is
missing, install `@sableui/react` from npm, run `sable init` and apply what it
prints; otherwise run `sable doctor` (`--fix` repairs wiring). See one Sable component render before
building, and reuse a running dev server. An existing app keeps its router and data
layer; `getting-started` has the stack for an empty one.

## Build

1. **Scope and direction.** `scoping-a-product`; then `setting-a-direction` and its
   "Starting points" entry for this kind of product (`--section "Banking"`). Write scope
   and the chosen direction into the builder's part of `design/brief.md` (`sable brief
   --template` has the headings): scope, the seven lines and how they differ from your habits, and
   the screens table, where every screen and its phone layout says what the
   signature idea does there. Label invented content.
2. **The kind of thing.** One core: `designing-an-app` for product screens, or
   `building-a-marketing-site` for a landing, pricing or sign-up page, with its
   "Typography" and "The hero". Then `building-a-page` (or `building-a-tool`) for
   the mechanics. Then `deciding-the-details`: the judgments a senior designer makes
   unasked. Now write code. Read each later section as you reach that screen:
   "Lists and tables" with the first list, "A focused flow" with the first flow.
3. **Search, then compose.** `sable search "<need>"` for each recognizable element
   before you write it, then `sable component <Name> --props`. Design the one to
   three signature surfaces first (`designing-a-surface`).
   - **Behaviour** (controls, fields, overlays, menus, tabs, anything with focus,
     keyboard or ARIA) is always Sable's; a rebuilt one loses states and keys.
   - **Parts** (Card, Entity, Avatar, layout primitives) compose freely.
   - **References** (patterns, blocks, results marked ◇) show anatomy, never the
     design: apps on Sable should not all look alike.

   Style in this order: variant, Sable utility,
   semantic token, app CSS. `className` on a component is for layout. Check names
   (`sable token`, `sable utility`, `sable icon`): an unknown icon draws nothing.
   When nothing fits: `building-with-sable`, "Required library use".

   A drawn signature surface (a metal faceplate, a turntable):
   `building-an-expressive-surface`, "Your own materials and artwork".
4. **Preset.** The direction becomes the app's own preset in light and dark, with a
   `ThemeSwitcher`, unless the brief rules a mode out (`using-presets`, then "Build a
   product" for the code). Load its fonts; a preset only names them.
5. **Media.** `using-media` and its section for this kind of product, whenever the
   product is about things people look at and for every marketing page. A build
   with no pictures is a decision the brief states, not a default.
6. **As needed:** `choosing-a-component`, `creating-design-assets`,
   `choosing-motion`, and the foundations your screens lean on
   (`typography|color|spacing|shape|surfaces|motion|scrolling|accessibility`).
   `AGENTS.md` is reference, not required reading.

## Fix: the short path

A `fix` is a scoped change to UI that already uses Sable: a wrong prop or variant,
a lint or doctor finding, a broken state, one control swapped. It needs this
section and the CLI from "Set up"; skip the design guides, the preset work and the
finish checklist.

1. Read only what the change touches: `sable component <Name> --props`, an example
   (`sable search "<need>"`), `sable token` or `sable utility` for styling, and a
   foundation only when the fix is about type, spacing, motion or accessibility.
2. Change the smallest amount of code that fixes it. A defect inside a Sable
   component is patched, not restyled (`sable docs patching-a-component`).
3. Run `sable check <changed paths>` and the project's own build and type checks,
   then look at the affected state rendered, in every colour mode the app ships.

Escalate to `polish` and its finish checklist when the change moves layout or
hierarchy, touches a signature surface, spans more than one screen or flow, or
the check turns up more than the fix. Say that you escalated, and why.

## Polish: keep the direction, raise the finish

A `polish` improves a build that exists and keeps its idea. It skips "Set up"
beyond the CLI and skips the build guides: read `finishing-a-design`
and `sable docs design-critique`, plus the brief or preset the project already
has. From a kind guide (`designing-an-app`, `building-a-tool`,
`building-a-marketing-site`) read only the section you are restructuring.

1. Capture every screen as it is, desktop and phone, and keep those captures.
2. Get a critique of that state from a fresh reviewer, and run `sable inspect`.
   This round sets the work and does not count toward the chosen rounds.
3. Tell the user what you found and what you will leave alone. Ask only when
   a finding would change the direction, the copy or the product.
4. Work in this order: what leads on each screen and how far it stands above
   the rest; the rhythm between sections; shared edges and baselines; the
   phone as its own layout; then states. Finishing detail on a screen with no
   lead is wasted. For "make it bolder" or one flat section: `designing-a-surface`,
   "When one part reads flat".
5. Run the finish checklist. Report before and after with measured values, and
   list any copy you wrote so the user can approve it.

## Finish checklist — before you call any build or polish done

A build is delivered when it has been checked, measured, finished and judged, in
that order. Steps 3 and 4 are where the quality comes from: in test builds every
serious problem was found there, after all the automated checks had passed.

1. **Check.** `sable check <source paths>` (default `src`) runs `sable doctor`,
   `sable lint` and `sable grade`, and exits 1 if any fails. Repair findings
   instead of suppressing them. Act on its notes too (unused CSS, app-built parts
   Sable already ships, rebuilt parts, a colour-modes warning). Run the
   project's own build and type checks.
2. **Measure.** `sable inspect <url> --captures .sable/review` on every route
   (`--mode both` when it ships light and dark). It measures what lint cannot
   see and saves the captures the next steps need: each width full page,
   greyscale, and the focus ring (Sable draws it; never add a global
   `:focus-visible` rule). Include a phone, the default and a large window
   (the default sizes are 1280, 390, 1920 and 2560). Take open menus,
   dialogs and later steps with `sable capture`, and film anything that moves or loads with `sable capture --record <screen>`. Fix what it reports as broken. Each
   observation is a question: answer it by fixing the screen or by saying why it is intended.
3. **Finish.** `finishing-a-design`, its core: first whether each main screen is
   useful at 390px (can the person see what they came for, and act on it), then
   fifteen checks of spacing, alignment and type at desktop and 390px. Read a later
   section when its check fails. Fix each at its source, not with a nudge. A desktop
   app, kiosk or TV has no phone: write its window sizes in the brief
   (smallest, default, largest), put them in `.sable/inspect.json` as `widths`
   (`sable inspect` then uses them every time), and
   read every "390px" and "phone" in the guides as its smallest window.
4. **Judge.** `sable docs design-critique` (yours is "How many rounds"; the reviewer
   reads it whole), by a second agent given only the
   captures (large and phone sizes, interactive states, a recording where something
   moves), the direction's seven lines, the brief's references and what it must
   not look like, the decisions already made, that guide, `deciding-the-details` and
   `sable docs craft-review`: not your reasoning or the code. It returns a verdict and
   findings. Fix them, recapture, and send the new captures to a fresh agent. Repeat until the verdict is "holds up" or the
   rounds the user chose run out (three when nobody chose). "Holds up, if these
   are fixed" is not a pass while any of them is blocking: fix them and have a
   fresh reviewer check those fixes, in the last round too. Say which round you
   stopped at and what was left. A verdict of "tidy
   and anyone's" is not answered with defect fixes: go back to the direction
   and recompose the signature surfaces. Without a second agent, do it
   yourself and say so.
5. **Use it.** `reviewing-a-journey`, and `testing-with-real-data`, "Build one
   worst-case dataset": operate the primary task and its
   recovery path by keyboard and by touch through loading, empty, error and
   success, with the realistic worst case for every value.
6. **Watch it.** `layout-stability`, "Rules", and `reviewing-motion`, "Test the
   behavior": on a slow, cold load nothing moves that the person did not move; motion
   explains a change; with `prefers-reduced-motion` state still changes and
   nothing keeps moving.
7. **Account for it.** Write the reuse inventory: the Sable parts, utilities and
   token groups used, and every app-owned UI or CSS addition with the catalog
   search that justified it, starting from what `sable check` listed. Keeping
   your own layout is fine; behaviour still comes from Sable. Record a part
   Sable lacks with `sable gap "<need>" --search "<query>" --missing "<smallest
   addition>" --stand-in <file>`.
8. **Keep what you learned.** `learning-from-builds`. Keep conditional
   lessons with evidence; never fabricate human approval. When the user
   corrected the design more than once, propose those corrections as rules,
   each with its reason, and write the ones they approve into the project's
   instructions.

No Sable command scores taste. A passing `sable check`, whatever number it prints, says
the code keeps Sable's contract, and a clean `inspect` is a set of measurements. Neither
says the design is good, and the delivery must not imply it. Report which captures were
judged, by whom, the verdict, and which of these steps you did not do.

## Deliver

Say what you built, the preset and revision, the checks run, and what is
unfinished or untested.

- **Offer the next step, so the user need not remember the modes.** End a
  delivery with one or two things they could ask for next, in their product's
  words and chosen from what you saw, never the whole list:

  | You noticed | Offer |
  | --- | --- |
  | Parity items or explorations proposed and not picked, or basics left out | "Want ideas for what <the product> could do next? Ask me to explore." Name one you would start with. |
  | A screen that passed the checks and still looks ordinary to you | A `polish` of that screen, saying what you would raise. |
  | Screens you did not touch, or a project that predates the current rules | An `audit`. |
  | The user corrected the look more than once | Saving the direction as a preset (`inspire`). |

  During a `fix` or `polish`, a missing basic you happen to see (no search on
  a long list, no way to undo) gets one line at the end, not a detour. Do not
  repeat an offer the user has declined in this project; the brief records it.
- **Where the user's direction won over a rule or a guide,** record it
  (`sable inspect --accept <check> --reason "<whose direction>"`), and list at most
  five such places with what the rule would do. Offer; never apply without a yes
  (`craft-review`).
- **Low adoption is the user's call.** When `sable check` says `none` or `low`, show
  the swaps and what each gains, and ask before moving working screens
  (`auditing-an-app`, "Adoption").
