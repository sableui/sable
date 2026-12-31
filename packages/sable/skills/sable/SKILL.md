---
name: sable
description: Use for any UI work in a project that depends on @sableui/react (a page, a component, styling, layout, theming, or a UI fix), even when the request does not mention Sable. Builds websites and apps from the installed Sable library, turns inspiration into reusable presets, audits and polishes existing interfaces, proposes features worth adding, and fixes scoped defects. Not for unrelated backend tasks.
---

# Sable

Build the user's idea with the installed Sable library. The brief decides content and
behavior, the direction decides the look, Sable supplies components, tokens and checks.
Where a guide disagrees with the person's brief or the direction they picked, theirs
wins; "Deliver" says how to record it.

Read guides a part at a time, at the step that needs them; read whole, they fill your
context. `sable docs <name> --detail brief` prints a guide's **core** and when to read
each later section; `--section "<heading>"` prints that section. A guide named here
means its core; a name in quotes is a section.

## Interface defaults

Apply these when writing or reviewing UI across a product. They are what to do
when nobody has said otherwise: a direction the person picked, their brief, or
an example they supplied leads where it differs.

### UI copy

- Cut text the person can act without. State each fact once per page. Keep what
  helps someone decide, understand a consequence, or recover from an error.
- Use plain, literal words customers know. Use one term per concept across
  screens. Omit internal names, technical jargon, slogans, cute headings, and
  phrasing that defines something by rejecting an alternative.
- Give each input an associated label. Keep required formats, limits and
  consequences visible before the action. On failure say what was saved,
  what is still unknown and how to recover. Claim success only after confirmation.
- Label buttons with the exact action, such as “Create project.” Use sentence
  case. Omit zero-padded numbering and all-caps styling. In product UI, omit
  eyebrow labels. On a marketing page an eyebrow is an accent to use
  sparingly: at most one per view.
  Separate adjacent facts with spacing or columns. Omit separator characters
  such as dots and pipes between labels.

### Less UI

- Keep only the elements needed for the task. Remove counts, timestamps, KPI
  tiles, and share bars unless someone can act on them.
- Use as few borders as possible. Group content with spacing. Never nest
  borders or use a colored left border as an accent.
- Reserve badges for exceptions people need to notice. Show routine metadata
  as plain text. Use color only to convey meaning. Omit pulsing dots and
  decorative icons. Choose icons by meaning. Skip the sparkle icon, whatever
  the icon set calls it, as decoration or as shorthand for AI.
- Leave gradients and glows off unless the person asks for them, or their
  direction, brief or examples show them. Then use them as directed.
- Hide sections that do not apply. Show an empty state with an action only
  when the person can add the missing data.

### Layout

- Give each view one clear focal point. Group related items closely, leave
  larger gaps between groups, and put each control beside what it changes.
- Use the shared page container. Give labels, controls, and summaries its
  available width before wrapping or truncating. Align edges and give
  sibling controls the same size.
- Check that the main content is visible before scrolling on a 14-inch laptop.
  Check narrow widths too.
- Reserve space for loading, hover, and selection so content stays in place.
  Keep font weight unchanged on selection.

### Typography

- Choose a Sable type tier for each role. Keep the semantic heading order.
  Use spacing to show which paragraph belongs to which heading.
- Judge type with real content at its rendered size. Read a paragraph, inspect
  the smallest control label, and check wrapping at narrow widths and 200% zoom.
- For sustained reading, use the shared prose measure. When choosing a face
  or diagnosing hierarchy, wrapping, figures, or font loading, use
  `sable docs typesetting-a-screen`.

### Behavior

- When a row has a primary action, make the full row clickable and give it a
  cue visible before hover. Keep any secondary controls independently operable.
- Lead with the next decision. A summary helps someone comparing results.
  In a working queue, keep the next item and its actions in reach.
- Use one loading skeleton shaped like the final content. Keep it in place
  until the result is known, then show the content or the applicable empty state.
- Use one filled button for the view’s primary action. Keep one modal open at
  a time. Handle a related choice inline or as a step in the same dialog.
- Store active tabs and filters in the URL so links and refreshes restore the view.

### Consistency

- Reuse the existing component. Apply shared changes to every sibling page
  that uses the same pattern.
- Use recognizable logos for brands, dependencies, and integrations where
  possible. Give each logo an accessible name.
- Reserve monospace for literal machine text such as code, commands, and IDs,
  and for existing button and badge themes. Use body type for menu and dropdown options.
- Match a chart's line to the accuracy the data needs. Default to straight
  segments with visible points, so each value reads exactly. A smooth curve
  suits an average or a general trend. Follow the person's direction when
  they give one. Always render isolated data points, including a series with
  a single observation.

## Route the request

These are agent modes, not shell commands. Route plain requests yourself.

| Mode | Outcome |
| --- | --- |
| `build <idea> [using <preset>]` | Brief, build, finish, judge, deliver it working. Alias: `create`. |
| `inspire <references>` | Save a previewable preset (`creating-a-preset`). Stop before a product build. |
| `audit <interface>` | Report prioritized findings (`auditing-an-app`). Repair only when asked. |
| `polish <target>` | Improve what exists, keep its direction, verify the affected states. |
| `fix <target or finding>` | Repair one scoped defect on the short path below. |
| `explore <product or area>` | Propose what it could do next (`scoping-a-product`, "`explore`: the same"). Build only what the user picks. |

A new-product brief is a `build`; a follow-up edit is a `polish`, or a `fix` when it
names one defect. Asked for a direction only, stop before implementation.

| When the request is | Read first (the core) |
| --- | --- |
| "Move this app onto Sable", "use Sable's theme or look" | `converting-an-app`. Never a `build` or a palette copy: show the `sable check` swaps, ask once, `polish` a screen at a time. |
| A tool: editor, console, tracker, queue, "like Linear" | `building-a-tool` |
| A TV, kiosk, wall, handheld console or slide | `building-a-page`, "Screens at other distances" |
| Opened for fun or a moment: game, kids, feed, onboarding, launch | `building-an-expressive-surface`. Name those surfaces in the brief. |
| Explicitly an iOS app prototype | `building-an-ios-prototype`, whole. Sable on every screen, never `konsta`. |
| A supplied preset | `using-presets`. If the app exists, apply and render it (`polish`). |
| "Show alternatives" | `setting-a-direction`, "Show three directions". Stop at the comparison. |
| "What next?", "any ideas?", "how does this compare to X?" | `explore` |
| "What can you do?" | List the modes in plain words, each with an example about their product. |
| Upgrade, agent setup, Stop hook | `upgrading-sable` |

## Start with a conversation

Before a `build`, an `inspire`, or a `polish` whose complaint is the look, read the
request, the conversation and the project (`design/brief.md` first), find out which of
these it is, and ask only for what is open.

| The user has | Then |
| --- | --- |
| A filled brief at `design/brief.md` | Their answers, and anything marked "Picked", are fixed. Fill only the blanks and say where you interpreted (`writing-a-creative-brief`, "How the builder applies"). "Proposed" was the builder's and may change. |
| An idea and little else | Ask the questions below, show three directions, build the one they pick. |
| Their own designs (Figma, screenshots, mockups) | Read them first: Figma with its tools, images by viewing them. Build to the design, not toward Sable's defaults; confirm what is open. |
| A brand (colours, fonts, a logo, a site) | The brand fixes colour and type; directions cover only what it leaves open. |
| Images, art direction, or a reference ("like Linear", a URL) | Study what they make possible in layout, not only colour (`setting-a-direction`, "Study what was supplied"). Say what you take and leave. |
| A build they are unhappy with | A `polish`, not a new build: critique it, agree what changes and what stays. |

For a new product, ask in one message, each question with two to four concrete options
and your recommendation first. Use the host's question tool when it has one.

1. **The product and the person.** What it is, who uses it, how often, on what screen
   (phone, desk, TV, kiosk, slide).
2. **What matters most.** The one thing a person opens it to do or see. It leads.
3. **The company it keeps.** Two or three products they admire for this, and why. Offer
   candidates.
4. **The feel.** Calm, dense or expressive; light, dark or both; what it must not look
   like.
5. **What exists.** A brand, a design, real content, data, photography, or nothing.
6. **How far to take it.** Review rounds before they see it: quick (1), standard (3) or
   thorough (up to 7), with the time each adds (`design-critique`, "How many rounds").

When the look is open, end the same message with how to set it:

> 1. **See three directions and pick (recommended).** I build your main screen three
>    ways; you choose or mix. It took about 17 minutes in the one build we timed. Going
>    straight to one is quicker and tends to come out safer.
> 2. **Write the creative brief,** alone or with me, if you know what you want. About a
>    page; I'll save a blank one (`sable brief --template`) at `design/brief.md`.
> 3. **Leave it to me.** I pick one, say which and why, and carry on.

Then, in this order:

1. **Propose the scope** (`scoping-a-product`): what the product must do, what the best
   in its category do, and ideas of your own, with your recommendation.
2. **Set up**, below, and read what "Build" step 1 names.
3. **Show the directions** (`setting-a-direction`, "Show three directions") and wait for
   the pick.
4. **Record it** in `design/brief.md` before the second screen
   (`writing-a-creative-brief`, "Record the pick"). That file is the one brief: their
   words, the pick, blanks marked "Proposed: ...", your part below.

Skip step 3 when a brief, a design, a preset or an existing direction settles the look,
for a small task, or when the user said to just build it. With no one to answer, pick
one direction, derive the rest from the product, and state both when you deliver.
"Sable's default look" is never a direction.

## Set up

Read the project's instructions. `sable` here means the installed package's
`bin/sable.mjs`, run from the target app (`pnpm exec sable`); never a bare `npx sable`,
which fetches an unrelated package. If Sable is missing, install `@sableui/react` from
npm, run `sable init` and apply what it prints; otherwise run `sable doctor` (`--fix`
repairs wiring). See one component render before building, and reuse a running dev
server. An existing app keeps its router and data layer; `getting-started` has the stack
for an empty one.

## Build

1. **Read, before any code:** `setting-a-direction` and its entry for this kind of
   product (`--section "Banking"`); one of `designing-an-app` (product screens) or
   `building-a-marketing-site` with its "Typography" and "The hero" (landing, pricing,
   sign-up); `building-a-page` or `building-a-tool` for the mechanics; and
   `deciding-the-details`.
2. **Finish the builder's part of the brief:** scope, the seven lines, and the screens
   table. For a public page, draft the opening with the real subject, one useful
   fact and the next step. For a tool, identify the item being changed and where
   the result will appear. Try both widths with the real words and assets before
   committing to the layout. For local images or fonts, view the sheet from
   `sable assets <file-or-folder>`. Check the subject, text area and real words
   (`creating-design-assets`, "Preview local images and fonts"). Label sample
   data and keep claims verifiable.
3. **Search, then compose.** `sable search "<need>"` for each recognizable element
   before you write it, then `sable component <Name> --props`. Design the one to
   three signature surfaces first (`designing-a-surface`), and read a guide's later
   section when you reach that screen: "Lists and tables" with the first list.
   - **Behaviour** (controls, overlays, tabs, anything with focus, keyboard or ARIA) is
     always Sable's; a rebuilt one loses states and keys.
   - **Parts** (Card, Entity, Avatar, layout primitives) compose freely.
   - **References** (patterns, blocks, results marked ◇) show anatomy, never the
     design: apps on Sable should not all look alike.

   Style in this order: variant, Sable utility, semantic token, app CSS. `className` on
   a component is for layout. Check names (`sable token`, `sable utility`, `sable
   icon`): an unknown icon draws nothing. When nothing fits: `building-with-sable`,
   "Required library use". For a drawn surface (a metal faceplate, a turntable):
   `building-an-expressive-surface`, "Your own materials and artwork".
4. **Preset.** The direction becomes the app's own preset in light and dark, with a
   `ThemeSwitcher`, unless the brief rules a mode out (`using-presets`, "Build a
   product" for the code). Load its fonts; a preset only names them.
5. **Media.** `using-media` and its section for this kind of product, for every
   marketing page and whenever the product is about things people look at. No pictures
   is a decision the brief states, not a default.
6. **As needed:** `choosing-a-component`, `creating-design-assets`,
   `choosing-motion`, and the foundations your screens lean on
   (`typography|color|spacing|shape|surfaces|motion|scrolling|accessibility`).
   `AGENTS.md` is reference, not required reading.

## Review controls in each state

- Within a surface, give each icon-only action one meaning. Repeating the same
  action on different items is fine. Closing must never look like deleting.
  Use a distinct removal symbol or visible destructive verb.
- Share text edges and action centers across the header, fields and list rows
  that form a column. Allow 1 CSS pixel for rounding. Check actual glyphs.
- Name the required states, including populated, editing and expanded views
  when present. End each interactive recipe with `waitFor` on its visible
  result. See `sable docs reviewing-a-design --section "Interactive state coverage"`.

## Fix: the short path

A `fix` is a scoped change to UI that already uses Sable: a wrong prop or variant, a
lint or doctor finding, a broken state, one control swapped. It needs this section and
the CLI; skip the design guides, the preset work and the finish checklist.

1. Read only what the change touches: `sable component <Name> --props`, an example
   (`sable search "<need>"`), `sable token` or `sable utility` for styling, and a
   foundation only when the fix is about type, spacing, motion or accessibility.
2. Change the least code that fixes it. A defect inside a Sable component is patched,
   not restyled (`patching-a-component`).
3. Run `sable check <changed paths>` and the project's own build and type checks,
   then look at the affected state rendered, in every colour mode the app ships.

Escalate to `polish` and its finish checklist when the change moves layout or
hierarchy, touches a signature surface, spans more than one screen or flow, or
the check turns up more than the fix. Say that you escalated, and why.

## Polish: keep the direction, raise the finish

A `polish` improves a build that exists and keeps its idea. Read `finishing-a-design`
and `design-critique`, plus the project's brief or preset. From a kind guide
(`designing-an-app`, `building-a-tool`, `building-a-marketing-site`) read only the
section you are restructuring.

1. Capture every screen as it is, desktop and phone, and keep those captures.
2. Get a critique of that state from a fresh reviewer, and run `sable inspect`.
   This round sets the work and does not count toward the chosen rounds.
3. Tell the user what you found and what you will leave alone. Ask only when
   a finding would change the direction, the copy or the product.
4. Work in this order: what leads on each screen and how far it stands above
   the rest; the rhythm between sections; shared edges and baselines; the
   phone as its own layout; then states. For "make it bolder" or one flat section:
   `designing-a-surface`, "When one part reads flat".
5. Run the finish checklist. Report before and after with measured values, and
   list any copy you wrote so the user can approve it.

## Finish checklist — before you call any build or polish done

A build is delivered when it has been checked, measured, finished and judged, in
that order. Steps 3 and 4 are where the quality comes from: they find the serious
problems after every automated check has passed.

1. **Check.** `sable check <source paths>` (default `src`) runs `sable doctor`,
   `sable lint` and `sable grade`, and exits 1 if any fails. Repair findings
   instead of suppressing them. Act on its notes too (unused CSS, app-built parts
   Sable already ships, rebuilt parts, a colour-modes warning). Run the
   project's own build and type checks.
2. **Measure.** Run `sable inspect <url> --captures .sable/review/<route>` with
   a separate folder per route and round. Add `--mode both` for light and dark
   and `--edges` where layouts change at breakpoints. The default widths are
   1280, 390, 1920 and 2560. Inspect the full pages, greyscale and focus ring
   (Sable draws it, so avoid a global `:focus-visible` rule). Use
   `sable capture --strict` with `requiredStates` for interactive views. Review
   each image and cite each state in the interaction review. Film changes and
   loads separately with `sable capture --record <screen>`. Fix breakage. Each
   observation is a question: fix the screen, or say why it is intended.
3. **Finish.** `finishing-a-design`, its core: first whether each main screen is
   useful at 390px (can the person see what they came for, and act on it), then
   fifteen checks of spacing, alignment and type at desktop and 390px. Fix each at its
   source, not with a nudge. A desktop app, kiosk or TV has no phone: write its window
   sizes in the brief (smallest, default, largest), put them in `.sable/inspect.json`
   as `widths`, and read every "390px" and "phone" in the guides as its smallest window.
4. **Judge.** `design-critique` (you read "Who judges", "Writing the findings" and "How
   many rounds"; the reviewer reads it whole), by a second agent given only what "Who
   judges" lists: not your reasoning or the code. Fix its findings, recapture, and send
   the new captures to a fresh agent until the verdict is "holds up" or the rounds the
   user chose run out (three when nobody chose). "Holds up, if these are fixed" is not a
   pass while any is blocking: fix them and have a fresh reviewer check those fixes, in
   the last round too. "Tidy and anyone's" is not answered with defect fixes: go back to
   the direction and recompose the signature surfaces. Without a second agent, do it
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

A passing `sable check` says the code keeps Sable's contract, and a clean `inspect` is a
set of measurements. Neither says the design is good, and the delivery must not imply
it. Report which captures were judged, by whom, in how many rounds, the verdict, what
was left, and which of these steps you did not do.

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
