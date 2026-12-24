# Task: reviewing a rendered design

Review has two separate results: code conformance and observed design quality.
This guide covers capture, evidence and the measured checks. Whether the
design is good (what leads, whose it is, whether it holds up beside its
references) is judged with [design-critique.md](./design-critique.md), which
runs on the same captures.
`sable grade` checks source; it cannot see a screen, operate a flow, or judge taste.
Its pattern similarity is descriptive. Original composition is not a defect.

## Capture a reviewable build

Save the surface brief, then capture the rendered route at a desktop width of at
least 1024px and a mobile width of at most 480px. Record the actual viewport,
route/state, supported color mode, and motion setting with each artifact. Inspect
the whole route as well as its first viewport. Ensure fonts and media have loaded.
Charts and other arrival motion draw when they scroll into view, so a full-page
still taken with full motion shows the ones below the fold empty. Scroll the route
through first and let the motion finish, or take that capture with
`prefers-reduced-motion: reduce` emulated (everything then starts drawn). Don't
report an undrawn chart as a defect without checking which happened.
Capture every main route at 1920px as well, and at 2560px when it is fluid or fits one
scene to the window. Many people work at that size, and faults there (small type in a
wide field, stranded content) do not show at 1440. A width cap also applies only once
the viewport minus app chrome exceeds it, so at 1024–1440px `wide`, `full` and fluid
usually look the same.
Capture the interactive states too: hover and focus, an open menu and dialog, a
selection, loading, empty and error. Stills of the resting screen miss most of what a
person does with it.
Use a recording or an observed interaction report for behavior that a still cannot
show. Include reduced motion and every color mode the surface promises to support.

For connected routes, extend this review with
[reviewing-a-journey.md](./reviewing-a-journey.md), following the complete task and
recovery rather than judging isolated screens. For temporal behavior, use
[reviewing-motion.md](./reviewing-motion.md) to retain and inspect playable
evidence or a timestamped frame sequence with its limits. For identity-bearing
media and fonts, verify the actual assets, responsive crops, and fallbacks using
[creating-design-assets.md](./creating-design-assets.md).

```bash
pnpm exec sable grade src --json
pnpm exec sable grade --template > design/review.json
```

The first command reports `sourceHash`. Copy it into `build.sourceHash` in the
review template for the source you captured. Source changes invalidate that record;
re-capture affected states and update the hash after a repair. Artifact paths are
relative to the review JSON. The fingerprint covers all non-test files in the
supplied targets and Sable's runtime implementation, registry, and lint contract.
Use `sable grade src public --json` when images or fonts live in `public`; remote
resources are outside its coverage. Keep review JSON and captures outside those
targets so the review does not fingerprint itself. On shells with non-UTF-8
redirection defaults, save the template as UTF-8 JSON.

Source fingerprints normalize CRLF to LF in known text formats so the same
checkout remains identifiable on Windows and Linux. Binary assets and artifact
hashes retain their exact bytes. Before/after iteration records must reference
distinct capture files; assigning a second artifact ID to one file is insufficient.

Each artifact also requires a `sha256` hash of its inspected bytes. Running the
grader with `--review` reports `review.artifactHashes` for the current files. Copy
those values into artifact records only after inspecting the corresponding files;
replacing a capture at the same path then makes the review incomplete. Neither
the source fingerprint nor an artifact hash proves someone inspected the screen.

The template starts with one example screenshot and one example report artifact.
Replace them with your own captures; as shipped they point at no file and fail
validation. Each artifact record has these fields:

| Field | Meaning |
| --- | --- |
| `id` | A unique name that dimensions, checks and iterations cite in `evidence`. |
| `kind` | `screenshot`, `recording`, or `report` (a written observation, such as a keyboard walkthrough). |
| `path` | The capture file, relative to the review JSON. It must exist and be non-empty. |
| `sha256` | The file's hash, copied from `review.artifactHashes` after you inspect the file. |
| `state` | The route and state captured, such as "checkout, payment error". |
| `viewport` | `{ width, height }` in pixels. Screenshots and recordings only. You need one at 1024 wide or more and one at 480 wide or less. |
| `colorMode` | `light` or `dark`. Screenshots and recordings only. |
| `motion` | `full` or `reduced`. Screenshots and recordings only. At least one artifact must be captured with reduced motion. |

## Review these eight dimensions

| Dimension id | Look for concrete evidence |
|---|---|
| `purpose-story` | The user's task is clear, copy is specific, evidence precedes a request to act, and sections advance the story or workflow. |
| `hierarchy-type` | A clear focal point, meaningful contrast, intentional wrapping, legible real fonts, and a valid heading outline. Reading text stays within the prose measure and aligns to the start; mixed sizes on one line share a baseline. The focal point and primary action are still findable in greyscale. |
| `layout-rhythm` | Shared anchors, coherent spacing relationships, useful density, and appropriate grouping rather than repeated default boxes. |
| `color-material` | Surface and ink pairs remain legible, most of the screen is neutral, the brand colour sits on what the view is for, red and green mean status only, imagery fits the direction, and all interactive states work. |
| `interaction` | The primary flow completes; hover, focus, loading, errors, empty states, and success communicate what happened. |
| `motion` | Transitions explain a change, timing suits use frequency, interruption behaves, and reduced motion keeps content available. |
| `responsive` | Content priority survives narrow widths, controls remain operable, text and media fit, and intended scroll regions are discoverable. |
| `accessibility` | Keyboard order, visible focus, names/roles, contrast, announcements, and touch targets work in the rendered context. |

For dense catalogues, inspect actual item names and values at phone width. A
table that fits the viewport can still crush its identifying column into a few
characters per line. Choose a readable row/card adaptation or a clearly
discoverable scroll region, preserving labels and access to the required fields.
Check long names, not only short placeholders. Inspect edge fades over the first
and last items too: a scroll hint must not wash out their text or actions.

Long names are one case of a larger pass. A surface that renders data it does
not own is reviewed with that data's realistic worst case as well as its sample:
[testing-with-real-data.md](./testing-with-real-data.md) covers the short name,
the missing field, the count of one, the empty and the huge list, other scripts
and doubled text size. Record the result under the `overflow` check. A surface
that loads data, images or web fonts is also watched on a slow, cold load and
through its updates: [layout-stability.md](./layout-stability.md). Record what
moved under `interaction`, or `responsive` when it is the phone layout.

## On a phone

A narrow viewport on a desktop browser tests the layout. It does not reproduce
a stuck hover, the tap delay, the software keyboard, the browser toolbar's
effect on height, or the notch. Say which of these you checked on a device and
which you could only read from source.

Sable's stylesheet already removes the tap highlight and the click delay from
its controls, keeps field text at 16px on touch so iOS does not zoom the page,
grows lone controls to a 44px target under a coarse pointer, and holds content
clear of the notch through `SafeArea`, `BottomNav` and the sheet. The app still
owns these:

| Check | Why |
|---|---|
| The viewport tag has `viewport-fit=cover` | Without it every `env(safe-area-inset-*)` is `0`, and `SafeArea` pads nothing. `sable doctor` checks it. |
| The viewport tag does not lock zoom | `user-scalable=no` and `maximum-scale=1` take zoom away from people who need it. The 16px field text already prevents the zoom they were added for. |
| `theme-color` has a value for each colour mode | The status bar and browser chrome take one colour otherwise: a white bar over a dark app. Match the top of the page, and update it when the app switches mode itself (`sable docs color-mode`). |
| Full-height layouts use `h-dvh` or `min-h-svh` | `h-screen` is the tallest the viewport gets, so a bottom bar sits under the browser toolbar. `dvh` for an app shell, `svh` for a page section. Linted: `viewport-height`. |
| An app shell sets `overscroll-none` on its root; inner scrollers `overscroll-contain` | Pull-to-refresh and the page's rubber band otherwise take over a drag meant for a sheet or a list. Leave a scrolling document alone. |
| Fields ask for the right keyboard | `inputMode`, `type="email"`, `autoCapitalize="none"` on usernames and codes, `enterKeyHint` so the return key says what it does. |
| Hover styling is not the only way to reach an action | A row menu that appears on hover does not exist on touch. |

For each dimension use `pass`, `revise`, or `untested`, with a specific observation
and supporting artifact IDs. Record the required behavioral checks separately:
`primary-flow`, `keyboard`, `overflow`, and `reduced-motion`. Do not mark a check
passed just because a component's underlying primitive supports it.

Before polishing, operate the first useful action from a fresh opening state at
both widths. A desktop sidebar often lands after a long introduction on mobile.
Check whether that order serves this task. When explanation genuinely comes
first, provide and test a clear route to the action; do not universally force a
button above the fold. Record what the visitor can understand and do before
scrolling, and what the next scroll reveals.

Inspect section boundaries and layered imagery at normal size and increased text
size. Negative margins, fixed-height heroes and positioned decoration can clip
labels or obscure live controls even when there is no horizontal overflow and
the heading outline is valid. Check that every control's visible area is also
clickable. Prefer a separate space for decoration when overlap has no purpose;
keep intentional overlaps only after verifying text, hit targets and narrow
layouts. An accessibility scan alone cannot settle this visual check.

Use opaque `focus-visible:ring-ring` or `ring-sidebar-ring`; reducing the ring to
`/40` or `/50` alpha can erase its contrast against the surface. The shared
`faded-focus-ring` rule catches those classes. A token contrast report establishes
the tested pairs, not the entire rendered product's accessibility.

Measure each captured route with `sable inspect <url>` (add `--mode dark` for
the other colour mode, `--grayscale <file.png>` for a greyscale capture). It
reports suggestions from the typography and colour foundations: fix the ones
the brief did not ask for, and keep the ones the user's direction calls for
with `--accept`. Then review what it cannot measure against `sable docs
craft-review`, a checklist generated from the foundation rules.

`sable inspect <url> --captures <dir>` also saves the captures that review
needs: each width full page (`--mode both` for light and dark), the first
width in greyscale, and the first width after three presses of Tab, with
`captures.json` listing them. Judge every one against the checklist's "Judged
on the rendered screen" lines and write one observation per line, naming the
capture. The builder of a page sees what was intended, so the stronger review
is a second agent given only the capture files and the checklist. Hover and
open states and other routes are not captured there. List them in
`design/captures.json` and take them with `sable capture`.

Run the greyscale check on each captured route: set `filter: grayscale(1)` on
`<html>` (DevTools, or the rendering emulation of the capture tool) and look
again. The primary action, the focal point and the order of importance should
still be readable. If they flatten into one grey, the hierarchy leans on hue;
fix it with size, weight, space or surface contrast, not with more colour. Then
remove the filter and check where colour sits against `sable docs color`: a wash
on every card, a coloured primary on headings or decorative icons, and red or
green category tags beside real status are findings.

A label on a filled role (a primary or destructive Button, the sidebar's active
item, a highlight, a success or warning badge) should clear 4.5:1 and APCA Lc 60 in
both modes. A colour retuned for dark mode often lands where dark ink passes the
ratio but reads muddy. `label-contrast`
in `sable lint` and `sable preset --check` find it and suggest the nearest pair
that reads; offer that pair. Keep a pair the user chose deliberately, recorded with
its reason (a lint disable or a preset `exceptions` entry), instead of overriding
it to finish.

Describe a defect as a visible or behavioral consequence: "The heading wraps to
six lines at 390px and pushes the action below the intended first decision point."
Then record the repair and before/after artifact IDs in `iterations`. Avoid vague
scores such as "feels 9/10 premium." Mark unsupported or uninspected claims untested.
State a repair as before, after and why, with the exact value and its
`file:line`: "`text-title-sm` → `text-title-lg` on the plan name: it was the
same size as the feature list under it." A repair with no value is a wish.

```bash
pnpm exec sable grade src --review design/review.json --json --strict
```

The evidence validator checks the record's completeness, artifact existence, and
source identity. `review-recorded` means the stated review is complete; it is not
an independent visual judgment. `evidence-incomplete` and `revision-needed` must
not be presented as approved work. Keep remaining issues explicit in `openIssues`.

For system changes, prove transfer with distinct original surfaces whose
information architecture differs: for example, a reading or persuasion page and
an operating tool. Keep the same content truth across iterations. Compare the
results against each brief, rather than against how closely they resemble Sable's
existing reference pages. Then capture a conditional lesson using
[learning-from-builds.md](./learning-from-builds.md).
