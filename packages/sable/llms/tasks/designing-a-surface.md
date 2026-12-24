# Task: designing a surface with Sable

Tokens make decisions consistent; they do not decide what deserves attention. This is
how one surface gets composed once there is a direction
([setting-a-direction.md](./setting-a-direction.md)).

## The core

- **Design the one to three signature surfaces first,** from the direction: the places
  the product's identity lives. Forms, settings, menus and tables can take Sable's
  defaults.
- **Decide what leads before choosing any container,** and set the major regions with
  real text and assets before decorating details.
- **Make the unasked decisions on purpose:** action order, labels, fit, controls over
  imagery ([deciding-the-details.md](./deciding-the-details.md)).
- **Patterns are anatomy, not the design.** A palette swap on a stock page is not a
  new composition.
- **Sable owns behaviour; the app owns composition and assets.** Repeated overrides to
  change a control mean a missing token or prop, so name it.
- **Visible actions work.** A demo of success shows changed data or a confirmation, not
  an inert button.

Sable's default identity is a starting point. A product can be light-first,
photographic, editorial, playful or quiet and keep its tokens and behaviour.

## When to read the rest

- **1. Write a short surface brief**: filling the builder's part of the brief; what
  each decision has to say.
- **2. Retrieve applicable lessons and contracts**: when the project has recorded
  lessons, an atlas or preferences.
- **3. Choose composition before components**: composing a signature surface.
- **4. Make the intended behavior real**: wiring its states and motion.
- **5. Inspect, repair, and record**: once it renders.
- **When one part reads flat**: "make it bolder", or a correct section nobody would
  remember.

## 1. Write a short surface brief

The product has one brief, `design/brief.md`: the user's answers first
([writing-a-creative-brief.md](./writing-a-creative-brief.md)), then the
builder's part (`sable brief --template` prints both). Only a large new surface
in an existing product gets its own `design/<surface>/brief.md`, holding what
differs. Between them they settle:

| Decision | Make it concrete |
|---|---|
| User and outcome | Who is here, what they need to understand or do, and the primary action. |
| Mode | Persuade, operate, read, or experience. This describes the job, not density. |
| Register | Page or workspace, with a reason based on scrolling and task behavior. |
| Content truth | Real or clearly labeled fictional data; required copy; available assets; unverified claims excluded. |
| Direction | The seven commitments from [setting-a-direction.md](./setting-a-direction.md), each a visible choice someone could disagree with: what leads, the company it keeps, type character, colour posture, density and shape, the device, the material. |
| Signature surfaces | The one to three places the product's identity lives (a shop's product card and search, a music app's player and album tile). Design these first, from the direction. Forms, settings, menus and tables take Sable's defaults. |
| Screens | One row for each screen in the "Screens" table: what leads, what the signature idea does there and on a phone, or that it is left out on purpose. |
| Width and columns | Each route's Region `max`, or fluid, and why; which content spans which of the 12 columns at which breakpoint, or "one measure, no columns" ([building-a-page.md](./building-a-page.md)). A grid is a choice per route; stating it is not optional. |
| Story | For each section: the user's question, the evidence or task it supplies, and what follows. |
| Hierarchy and rhythm | Focal element, type contrast, prose measure, alignment anchors, and section spacing relationships. |
| Color and material | Surface/ink pairs, where accent carries meaning, imagery treatment, supported color modes. |
| Interaction | Primary flow plus loading, empty, error, success, disabled, keyboard, and touch behavior. |
| Motion | Purpose, trigger, driver, timing, interruption, and reduced-motion result; include deliberate static decisions. |
| Adaptation | What stacks, moves, hides with an equivalent route, or becomes scrollable on narrow screens. |
| Review | Target routes, states, widths, and the uncertainty the proof build must resolve. |

For small changes, record only decisions that change. When the user requests
alternatives, or the look of a new product is open, show directions as
[setting-a-direction.md](./setting-a-direction.md) describes.
Keep a user-pinned identity fixed. Do not create decorative variation just to
satisfy a checklist.

## 2. Retrieve applicable lessons and contracts

```bash
pnpm exec sable atlas --search "editorial hierarchy" --contrast --limit 3 --json   # the project's atlas, if any
pnpm exec sable prefer --search "hierarchy" --scope project:<project-id> --json
pnpm exec sable learn --search "editorial hierarchy" --json
pnpm exec sable pattern --list
pnpm exec sable pattern LandingPage --skeleton
pnpm exec sable component Button --props
```

Read each lesson's `appliesWhen`, `avoidWhen`, and provenance. State what transfers
and what does not. A precedent is evidence for a decision in a context, not an
instruction to reproduce an entire aesthetic. If no lesson fits, proceed from the
brief and gather fresh evidence. Empty memory is valid, and opening these tools or
finishing a build does not supply human taste.

Use `sable atlas --show <id> --json` to retrieve full annotations and absolute
capture paths, then view the images. Retrieve only preferences matching the
project, brand, person, or task context. Scope and the present brief take priority
over how often a reference or preference was used in the past.

## 3. Choose composition before components

Patterns are references for anatomy and imports when their information
architecture matches. Use layout primitives and semantic HTML
for bespoke pages; record why a shell does or does not fit. The closest pattern's
similarity score describes reuse and cannot establish quality.

Record the ownership boundary: Sable behavior components and semantic tokens,
app-owned composition and assets, and any native controls or custom behavior.
Using Sable does not require every element to be a library component. Prefer its
public component APIs and token hooks for repeated control styling. If repeated
`!important` rules are necessary to change a control's type, spacing or shape,
identify the missing hook rather than claiming the app is fully system-driven.
Keep one-off editorial layout decisions local; propose a shared API only when
multiple real consumers need the same capability.

Use uniform rows for equivalent records, readable measure for prose, larger space
for the primary artifact, and deliberate density changes where the story changes.
A palette swap on a canonical landing page does not test a new composition.

Choose type size, weight, line-height, container width, and copy together. Select
HTML heading levels by document structure and visual tiers by hierarchy. A large
heading does not become semantically deeper because it needs smaller type.

When images, illustration, video, or fonts carry the message, use
[creating-design-assets.md](./creating-design-assets.md). Plan concrete subjects,
treatments, sources, responsive crops, and delivery budgets, then produce and
inspect the assets in the layout. A mood label or generation prompt alone is not
a finished asset; keep unresolved placeholders explicit in the review record.

## 4. Make the intended behavior real

Use Sable for behavior that it already owns. Custom interactive elements need
clear feedback, accessible names, focus visibility, and a complete action. A
successful demo must show a real result, such as changed data or a confirmation
with context. Do not leave visible primary actions inert.

Use motion to explain change or establish a deliberate reading cadence. Keep
frequent actions quick. Initial content may remain static. Avoid adding a reveal
to every section by habit. That is the calm default; a game, a consumer or
playful surface, onboarding or a launch page wants more, and
[building-an-expressive-surface.md](./building-an-expressive-surface.md) says
what and how much. Any bespoke animation must honor reduced motion and
Sable's policy; core primitives cannot control an unrelated animation driver.

For connected routes, use [reviewing-a-journey.md](./reviewing-a-journey.md) to
plan carried state, shared visual decisions, and recovery. For meaningful motion,
use [reviewing-motion.md](./reviewing-motion.md) to define and capture temporal
behavior. These extend the work when relevant; a small static surface does not
need a manufactured journey or animation.

## 5. Inspect, repair, and record

Run the consumer's typecheck, tests relevant to behavior, and `sable-lint`. Then
judge the rendered result with [design-critique.md](./design-critique.md)
(verdict first; a tidy, interchangeable screen goes back to the direction) and
follow [reviewing-a-design.md](./reviewing-a-design.md): inspect desktop and mobile,
exercise the primary flow and keyboard behavior, and test reduced motion. Fix
observed failures and recapture affected states. End only when the agreed work is
complete or the remaining limitation is explicitly recorded.

Distill a useful discovery through
[learning-from-builds.md](./learning-from-builds.md). Good builds may teach no new
rule. Do not claim timelessness or premium quality from a passing lexical score.

## When one part reads flat

"Bolder" is usually about one part of something that exists, and the reflex is to
add effects to it. Look at its neighbours first. A flat section is mostly one that
left out what the rest of the page does well: display type at full strength, the
device, real material, a change of density.

1. **Name the part, and leave the rest alone.** If the system cannot express what is
   needed, say which addition would and ask. A new colour or typeface is a change
   of direction, not a bolder section.
2. **Bring it up with what the product already owns:** its device, its type scale,
   its own objects, larger or closer. It should look more like this product
   afterwards, not less.
3. **Make one move completely, then quiet what surrounds it.** When every element
   gets louder the section gets flatter.
4. **Check the skeleton.** Cover the words. If size, position and material no longer
   show what the section is for, only the text got bigger.
