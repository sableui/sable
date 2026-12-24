# Task: decide the details nobody asked about

A direction says what the product should feel like. Between it and a finished
screen are dozens of small decisions that an experienced designer makes without
being asked. When a build skips them, the person has to state them one by one: in
one two-day project they had to give about a dozen.

Each entry is a judgment with its reason. When the reason does not hold on your
screen, choose the opposite and say why.

## The core

Decide these before the first screen, and go through them again on the render.

1. **Order a group of actions from its anchor.** The strongest sits at the edge the
   group is anchored to, and emphasis steps down away from it.
2. **One action is shown as itself.** A menu earns its extra click by holding two or
   more.
3. **The main surface does not explain itself.** Captions, legends, key hints and
   "all good" messages usually mean a label or control needs work. Give them another
   home.
4. **Say it once at display size.** After the name leads, everything near it adds
   facts.
5. **Labels and numerals are set, not left to fall.** Full names on one line, tabular
   figures, columns sized from the longest label.
6. **A document scrolls; a stage fits.** Decide which this screen is, then which
   region inside a stage may scroll.
7. **Controls over a picture are a material,** and their contrast is measured on the
   palest and the darkest picture.
8. **Rounder and larger means more padding.**
9. **A mode of one scene is not a page.** It keeps the scene, and Back leaves it.
10. **Movement follows what the thing is made of,** and starts with the input.
11. **Dragging never selects decoration.**
12. **A stand-in is honest, and its hand-over is recorded.**
13. **Judge at a large window as well as the default.**

## When to read the rest

- **Actions**: 1 and 2, before placing the first group of buttons.
- **Words and numbers**: 3 to 5, before writing labels and columns.
- **Fit and scale**: 6, 8 and 13, before setting the layout.
- **Scenes and imagery**: 7 and 9, when a picture, a map or an object fills the view.
- **Movement and loading**: 10 to 12, when something moves, drags or arrives late.
- **Run it as a pass**: once the screen renders, and in the critique.

## Actions

**Emphasis steps down from the anchor.** The eye meets the group at the edge it
hangs from, and that is the place it can find again without reading.

| The group is | Order on screen | Example |
| --- | --- | --- |
| At the end edge: a header, a footer, a dialog | weakest to strongest, left to right | `Remove   Edit   [Compare]` |
| At the start edge: under a heading, in a form | strongest first | `[Book a visit]   See prices` |
| Centred under an object | strongest first, or one action alone | `[Play]   Trailer` |

*Another order is right* when position already carries meaning, as Back and Next do,
or when the platform's convention is stronger than yours.

**Groups share the edges of the grid.** An action group ends on the edge its content
ends on, and keeps that anchor on sibling screens. Facts about an object share its
centre line or one of its sides. Before: a centred product, its price at the left
margin, its buttons at the right. After: all three on the product's centre.
*Break it* when a control belongs to one part of the object; then it sits on that part.

**One action, no menu.** A menu costs a click and hides the answer. Before: a "..."
button that opens onto "Delete". After: a quiet Delete button, with undo.
*A menu is right for one item* when more will appear by role or state, or when every
sibling row has several and the column has to stay regular.

## Words and numbers

**Explanation has a better home.** Text about the interface competes with what the
person came for, and is read once and then seen every day.

| The urge | Where it goes |
| --- | --- |
| A caption under a control | Into the label: "Sort" with a caption becomes "Newest first" |
| A legend | Onto the thing: name the line at its end, the region in place |
| Key hints | In menus and tooltips, or behind one help button |
| "Up to date", "All systems normal" | Nowhere, until it is not. Then say what is wrong and what to do |

*Keep it on the surface* when a mistake is costly, when a control is new and cannot
be guessed, or when status is the product: a monitoring wall shows "normal" on purpose.

**Do not say again what is already large.** Before: "Harbour House" across the
picture, then a panel titled "Harbour House". After: the panel opens with its first
fact, "3 bedrooms, sleeps 6". *Repeat the name* when the large one can scroll away, or
when the panel is a dialog or a receipt that has to make sense alone. A panel with no
visible title still needs an accessible name.

**Labels in full, on one line.** An abbreviation saves the designer space and costs
every reader a guess. Size the label column from the longest label in every language
you ship, then place the values: `Acceleration   8.4`, not `Accel.` or a wrapped
second line that breaks the rhythm. When it does not fit, change the layout: fewer
columns, or the label above its value. *Wrap or shorten* for names people typed, and
for abbreviations the audience says aloud (km, GDP).

**Numbers that are compared line up.** Use tabular figures in whatever face they are
in, display faces included (`tabular-nums`, when the face has them), one number of
decimals, one edge. Choose the column gaps: a label sits closer to its own value than
to the next pair. *Proportional figures* suit one number alone at display size.

## Fit and scale

**Fit a single scene to the window.** A document is read down, so it scrolls. A
player, a configurator or a board is looked at whole, and scrolling pushes part of
the answer away. Tie the object, its type and its gaps to one length, so the
composition scales together:

```css
/* App-owned: one length for the whole stage, limited by the shorter side. */
.stage { --app-stage-unit: min(1vw, 1.8vh); block-size: 100dvh; }
```

Name what may scroll inside it (the list, never the stage), with a visible sign that
there is more. Fitting holds down to the smallest window you wrote in the brief; below
that, or with enlarged text, let it scroll and never cut content off. Mark such a
screen with `data-sable-fits` (`data-sable-fits="1024"` if it scrolls below that
width), and `sable inspect` checks at every size that the page does not scroll and
nothing is cut off. *Let the screen
scroll* when its content has no natural end.

**Padding grows with roundness and type.** A curve takes away the corner that text
would otherwise have as clearance. In a full pill, start from about half the height on
each round end: near 24px in a 48px control, where a square one is happy with 14.
Set it in the preset or a component's size, not control by control. *Tighter is
right* for a lone icon or a one-digit count, which should be a circle.
Sable's buttons, fields and toggles already pad themselves for a round end and for
large type, so do not add padding to a pill by hand; for a roomier pill everywhere,
raise `theme-round-inset` or `theme-round-inset-type` in the preset.

**Look at it large.** At 1920 and 2560 a layout tuned at 1440 shows small type in a
wide field, a cap that strands the content, and gaps that no longer group. Decide what
the extra room is for: a larger object, another column, or margin on purpose. *Margin
is a good answer* for reading, where the measure matters more than the window.

## Scenes and imagery

**Controls over a picture are made of something.** An outline has to fight every edge
in the picture. Give the control a body: a tint of the picture's own darks, a blur
that calms what is behind, a soft light on its top edge. Blur alone adds little
contrast. In one build white text on blurred glass over a white car measured 2.1:1;
darkening what was behind took it to 5.5:1. Sable ships this material: use
`variant="floating"` on Button, Toggle and ToggleGroup and `sable-floating` on a
label, and put `data-floating="glass"` on the region or `theme-floating-glass: 1` in
the preset. Its contrast comes from the tint, so adjust `theme-floating-strength` and
`theme-floating-blur` rather than mixing your own translucent fill.

- Measure text at 4.5:1, and icons and the control's own cue at 3:1, on the palest and
  the darkest picture, at the pixels behind each control.
- Focus stays plain to see on any picture: Sable's ring, with a contrasting line
  outside it where the picture can match its colour. Removing drawn outlines from the
  resting look does not remove focus.
- *Solid fills are right* over busy or unknown pictures, for dense controls, and
  wherever blur costs frames. *An outline is right* on a flat, known ground.

**Modes stay in the scene.** When compare, edit and inspect all act on the same
object, keep the object in place and change what surrounds it. Losing it to a new page
makes the person find it again. Give the way out one place, let the browser's Back and
Escape use it, and return to the same object and position. Give a mode a URL when
someone would reload or share it. *A separate page is right* when the subject changes,
the task is long, or the scene would only be a backdrop to a form.

## Movement and loading

**Ask what it is made of.** A heavy rigid thing slides, rolls and settles; it does not
squash, stretch or bounce. Paper can flip and a ball can bounce. Before: a safe door
that overshoots and springs back. After: it starts slowly, swings and stops dead.
*Exaggerate* when the world is a cartoon and everything in it moves that way.

**Answer on the next frame.** The press state, the start of the turn or the thumb under
the finger appears with the input, before any data or heavy work. Later input takes
over from where the movement is. *Wait* only when moving early would claim a result
that has not happened: a payment, a deletion.

**Selection and drag.** Display text near a drag surface gets `select-none`, or a drag
that starts beside the object paints a selection across the name. Test a drag that
starts outside and passes over the text. *Keep selection* on anything people copy: a
code, an address, a price, body text.

**Stand-ins.** While something heavy loads, show a true version of it: a still of the
same object, pose, crop and light. If you do not have one, hold its space quietly. Do
not show a different object as though it were the real one, or a progress bar that
measures nothing. *Show nothing* when it settles in under about 300ms.

**Record the hand-over.** One still can miss a blank frame, a jump in size or a flash of
the wrong colour. Record a cold load, and each swap from stand-in to real, then step
through the frames (`sable docs reviewing-motion`).

## Run it as a pass

On the rendered screens, at a phone size, the default and a large window:

- Point at each group of actions: which edge does it hang from, and is the strongest
  action there? Open every menu and count its items.
- Cover every line that explains the interface. What can the person no longer do?
- Read each name and figure aloud. Which did you say twice?
- Find the longest label and the widest number. Did either change the rhythm?
- Does the stage fit at the smallest window in the brief and hold together at the largest?
- Put the palest and the darkest picture behind the controls. Measure, then press Tab.
- Drag across the text, press Back out of each mode, and record one cold load.

Write each miss as a finding with its fix. Where you chose the opposite on purpose, put
the reason under "Decisions and reviews" in the brief, so the next reviewer does not
reverse it.
