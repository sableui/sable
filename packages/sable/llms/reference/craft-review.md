# Craft review

The foundation rules that no lint rule or test can hold, generated from `src/foundations`. Lint reads source; these are facts about a rendered screen. Rules a build gate enforces are not repeated here: `sable check` reports those.

Craft is what holds in any style: line length, alignment, contrast, where color sits. It is not a look. A brief, a preset or a user's direction decides the look, and may ask for something a rule here advises against.

## How to use it

1. **Out of the box, follow every rule.** When the brief does not say otherwise, a build meets them without being asked.
2. **Measure.** `sable inspect <url>` checks the first group on the rendered page, at desktop and mobile widths, and reports suggestions. It never fails a build.
3. **Look.** The second group needs eyes on the rendered screen, in every color mode the app ships.
4. **Direction wins, and is said out loud.** Where the user's direction, example or reference departs from a rule, build what they asked for. Do not quietly correct it, and do not quietly drop the rule either: record the departure (`sable inspect --accept <check> --reason "<whose direction>"`) and report it when you deliver.

## Reporting a departure

When a build follows the user's direction against a rule, the delivery message says so, once, after the summary of what was built:

```
Built to your direction. Three places where Sable's foundations would do it differently, if you want them:
- The testimonial paragraph is centered over six lines, as in your reference. Start-aligned reads easier past four lines (typography).
- The hero heading uses the brand color. Ink keeps that color meaning "you can act here" (color).
- Body copy runs about 95 characters a line on desktop. A 66-character column is easier to read (typography).
Say which, if any, to apply.
```

Keep it to what a person would notice, at most five, each with what was built, whose direction it follows and what the rule would do. Offer; never apply without a yes. A suggestion the user declines is recorded with `--accept` and not raised again.

## Typography

`sable docs typography` has the reasons and the vocabulary. 3 more of its rules are enforced by a gate.

**Measured by `sable inspect`**

- Hierarchy comes from a clear jump (heading → title → body), then weight and space, before size. One screen needs few sizes: a title, a heading or two, body, a label and a caption. (`type-size-count`)
- Cap reading text at --measure-prose (about 66 characters a line). (`measure`)
- Paragraphs align to the start. Center only a short heading and a lede of up to four lines. (`centred-paragraph`)
- Text of different sizes on one line shares a baseline: <Row align="baseline">, or items-baseline. (`shared-baseline`)
- Punctuation hangs outside the text edge: a quotation's opening mark with sable-quote, a list's markers with sable-list. (`hanging-quote`)
- Last lines are handled by the tier: display and heading tiers balance, title and body tiers (down to body-sm) refuse a stranded last word. Add text-balance or text-pretty only to change that. (`orphaned-heading`)
- Never: list-inside on a list, or a bullet typed or drawn inside the text column. Instead: sable-list or sable-list-numbered on the native <ul> or <ol>. (`inline-list-marker`)
- Never: Justified text, a centered paragraph, or reading copy below body-sm. Instead: Start-aligned and ragged at body-md; body-xs only for dense data. (`justified-text`, `small-reading-text`)

**Judged on the rendered screen**

- Pick the tier by role, not by the size it renders at.
- Two text colors: foreground and muted-foreground.
- One heading-1 per route; headings descend without skipping levels.
- Numbers people read (money, counts, metrics, table amounts) take a text-num-* tier: the text face with tabular figures. Mono tiers are for machine identifiers and code: hashes, IDs, log lines, keys. In a 12px label or meta line, text-caption tabular-nums does the same job.
- The one figure a screen is for may take text-num-2xl, so it leads. Every other figure on the screen steps down to num-xl or below.
- One family carries the product. A second face is a display face, and it contrasts clearly with the first.
- Weight falls as text gets smaller and more frequent: 600 for the few headings and titles, 500 for controls and navigation, 400 for everything read. A selected row or tab is shown by its fill and ink, not by going bolder.
- To make all the type smaller or larger, set the base: --type-base (a unitless px number; 16 is the default, which gives 15px body and 13px cell text). It scales every tier, so 14 puts cell text near 11px: go down one step at a time and look. Never retune tiers one by one for it.
- A screen read from further away is the same scale, larger: data-screen on <html> (kiosk 1.25, tv 1.5, presentation 2), which multiplies the type, the spacing and the control ladder together. Never a per-element multiplier (calc(40px * var(--scale))), viewport-unit font sizes or browser zoom.
- Inside a Workspace, a panel's title is text-ui-title (14px · 600); compact text-title-lg resolves to it. Code follows too: text-mono-md and text-mono-caption compress to 12 / 11px at their own weight, so a CodeBlock matches the inputs beside it, and text-num-md and text-num-sm do the same beside body text. A reading view inside the tool (an overview, a document, a long form) is wrapped in <Density value="comfortable"> and gets the page tiers back.
- A mark attached to a line of type (a dot, a bullet, a timeline marker, a leading icon) sits in a box one line tall (h-[1lh] items-center) and is sized in em.
- Never: Uppercase in product chrome: nav and menu group labels, page eyebrows, table headers, section titles. Instead: Sentence-case text-caption or text-label-md in muted-foreground; hierarchy from size, weight and space.
- Never: Display tiers inside product UI, or two display sizes in one view. Instead: heading-1 for a page title; num-2xl for the one figure the screen is for, num-xl for other metrics. When that figure is typed in, NumberField variant="display" sets it.
- Never: Changing the root font-size (html { font-size: 14px }) to make a product denser. Instead: Workspace or <Density value="compact"> for denser controls and rows; --type-base only when the whole scale should shift, and then by a step (15), because it scales cell text too.
- Never: A new font family, or raw font-feature-settings / font-variation-settings. Instead: The theme's sans, mono and optional display; font-variant-numeric and font-weight.

## Color

`sable docs color` has the reasons and the vocabulary. 2 more of its rules are enforced by a gate.

**Measured by `sable inspect`**

- Most of a screen is neutral. Saturated color goes where attention should land. (`saturated-share`)
- The color that marks an action marks only actions. (`action-colour-heading`)
- Hierarchy survives grayscale. (`hue-only-action`)
- On a colored fill, every line of text takes the fill's own ink (bg-primary with text-primary-foreground). Rank the lines by size, weight and space. A large colored area that needs a quieter ink is a ColorScope. (`quiet-ink-on-fill`)
- Never: A pure black page, or pure gray neutrals under a saturated brand color, in a preset. Instead: A dark gray page (the bundled themes sit at 14–22% lightness) and neutrals carrying a little of the brand hue. (`black-page`)

**Judged on the rendered screen**

- One brand color. Everything else is a neutral, a status color or a category color.
- Red and green belong to status. A category on a screen that shows status takes another family.
- A preset's neutrals lean toward its brand hue.
- Judge a color where it is used, in every mode the app ships.
- Never: A color wash on every card, or a different hue for every section. Instead: Neutral surfaces, with color on the one element each view is for.
- Never: text-primary or bg-primary on a heading, a decorative icon or an illustration. Instead: text-foreground for the heading; a tone or a palette family for decoration.
- Never: tone="red" or tone="green" for a category that sits near real status. Instead: Another family (teal, blue, purple, pink, orange), and the status tones for status.
- Never: Lowering a tone's chroma in dark mode to calm it. Instead: Keep the hue and chroma and move the lightness; use the -mark token on bars, dots and washes.

## Spacing & sizing

`sable docs spacing` has the reasons and the vocabulary. 2 more of its rules are enforced by a gate.

**Measured by `sable inspect`**

- Control heights read the --control-* ladder. (`control-height-count`)
- Never: A fixed width sized to an English label. Instead: padding-inline and max-width with wrapping. (`text-overflow`)

**Judged on the rendered screen**

- Every margin, padding and gap is a step on the scale, and vertical space between blocks is whole baseline steps: an even Tailwind step (2, 4, 6, 8, 12) or a Stack/Row/Grid gap number.
- Related things sit closer than unrelated things.
- Space lives on the container (gap), not on children (margins).
- Single-column content inside a card stacks with flex flex-col and a gap, not CSS grid.
- A compact surface drops one whole step; a spacious one adds one.
- Every interactive element clears a 44×44px hit area.
- Borderless controls get roughly twice the gap of bordered ones.
- Never: Arbitrary values: p-[15px], gap-[7px], mt-[13px]. Instead: The nearest scale step.
- Never: Icons sized with type utilities (text-body-md on an <Icon>). Instead: text-{size} scale classes.

## Shape

`sable docs shape` has the reasons and the vocabulary. 3 more of its rules are enforced by a gate.

**Measured by `sable inspect`**

- A line that structures the screen is drawn at full strength: border-border for an edge, border-border-strong for the frames and rules a dense screen is read by. Never thin one with opacity. (`faint-structure`)
- Never: A thick colored stripe down one side of a rounded box (border-s-4 on a card, a callout or an alert). Instead: Note or Banner for a message; a tonal fill, a leading icon or a Badge for anything else. A square-edged quotation may keep a rule at its side. (`side-stripe`)

**Judged on the rendered screen**

- Use the theme radius for spacing and nesting. Sable smooths the painted corners automatically.
- Nested corners are concentric: inner radius = outer radius − inset. Write it as rounded-concentric-<outer>/<inset>, not a hardcoded step.
- The outer radius is always at least the inner radius.
- Never mix radii within one component.
- Actions and containers differ in shape, and the theme says how.
- High-contrast outlines (selection, emphasis) are inset rings; hairline chrome is a border.
- One edge treatment per boundary: a border, a ring or a shadow.
- Prefer a tonal step or space over a divider line.
- Never: rounded-[10px] or any off-ladder radius. Instead: The ladder step for the role.
- Never: A card inside a card with the same radius. Instead: Flatten the inner one, or use rounded-concentric-*.
- Never: border-2 for emphasis or focus. Instead: ring-2 ring-ring for focus; a tonal fill for emphasis.

## Surfaces & elevation

`sable docs surfaces` has the reasons and the vocabulary. 4 more of its rules are enforced by a gate.

**Judged on the rendered screen**

- Pick the elevation role, not a shadow value.
- A recessed area inside a surface (a segmented-control track, a pad, a preview well) is sable-well, and it takes no outline. Whatever sits on the well takes the surface's own color back (bg-popover inside a popover).
- One shadow per surface; never a heavy shadow with a heavy border.
- Do not elevate a static section to make it stand out.
- For modals, the scrim is the primary depth cue.
- Stack with the named layer scale.
- Never: shadow-[0_8px_30px_rgba(0,0,0,.2)] or any custom shadow. Instead: shadow-sm … shadow-xl by role.
- Never: bg-card on a popover, or bg-popover on a resting card. Instead: Match the token to the role.

## Motion

`sable docs motion` has the reasons and the vocabulary. 6 more of its rules are enforced by a gate.

**Judged on the rendered screen**

- Every motion has a reason: orientation, feedback, continuity or activity.
- Pop and slide exits are faster and do not overshoot; preserve timing chosen for other roles.
- Prefer opacity and transform when they preserve the intended geometry; measure necessary layout motion.
- JS motion reads useMotion().enabled and does nothing when it is false.
- One thing travels; two things do not blink. When a selection, a value or a mark changes in place, move the one element that represents it.
- Flourishes are expressive: multiply their durations by --motion-expressive and gate JS ones on useMotion().expressive.
- A state change finishes its story: refused shakes and says why, success confirms in place, armed asks again.
- Amplitude scales with smallness. A 16px glyph that turns on grows from nothing past its size; a surface travels from 0.96 and a press settles to 0.97.
- Stage a moment: the main object lands first, the follow-through after it.
- Celebrate only what a person chose, and only at full motion.
- Component motion props and MotionScope only turn motion down.
- Never: Motion on first paint of static content, or staggered entrances on every list. Instead: Reveal for one deliberate moment per view.
- Never: The motion library in the core package. Instead: src/motion (WAAPI, IntersectionObserver, View Transitions).

## Scrolling

`sable docs scrolling` has the reasons and the vocabulary. 1 more of its rules are enforced by a gate.

**Judged on the rendered screen**

- Vertical regions get a bar; horizontal regions get an edge fade.
- A horizontal region must work without a horizontal input.
- Reveal on scrolling, not only on hover.
- Never: scrollbar-hidden on a vertical list with no fade or paging. Instead: scrollbar-quiet.
- Never: A styled ::-webkit-scrollbar written per component. Instead: The scrollbar-quiet utility.

## Accessibility

`sable docs accessibility` has the reasons and the vocabulary. 4 more of its rules are enforced by a gate.

**Judged on the rendered screen**

- Use the component, not a div with a click handler.
- Every control has an accessible name.
- A live region exists before it has anything to say.
- On client-side navigation, update document.title and move focus to the new view's h1.
- Keep submit enabled; validate on submit and focus the first invalid field.
- Decorative layers over content take pointer-events-none and aria-hidden.
- Check focus and disabled states under forced-colors: active.
- Never: Color as the only signal (a red border with no message). Instead: Color plus text or an icon.
- Never: A label fill painted on a mark that carries no text — a meter, a segmented bar, a status dot, a chart series, a soft tint. Instead: The color's `-mark` token (`bg-success-mark`, `bg-tone-warning-mark/15`): the same hue lifted and saturated, held to 2:1 on the page. Text contrast is for text; a graphic owes visibility, and 3:1 (WCAG 1.4.11) only when it is the sole carrier of its meaning.
- Never: Blocking paste, or type="number" for codes and card numbers. Instead: type="text" inputMode="numeric" with the right autocomplete.
- Never: forced-color-adjust: none to 'fix' high-contrast mode. Instead: Let the system colors apply; verify the result.
- Never: outline: none without a replacement that survives forced colors. Instead: focus-visible:outline-hidden with focus-visible:ring-2 ring-ring. outline-hidden is a transparent outline that forced colors paint; a ring alone is a box-shadow, which they drop.

## Guardrails

`sable docs guardrails` has the reasons and the vocabulary.

**Judged on the rendered screen**

- Run `pnpm exec sable-lint` from your app.
- Check the rendered interface too.
- Never: Suppress a check without a reason. Instead: Document an exception on the preceding line with `// design-lint-disable-next-line <rule-id> -- <reason>`.
