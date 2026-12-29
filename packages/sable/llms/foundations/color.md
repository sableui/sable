# Color

Tokens say which color a thing takes. These rules say how much color a screen carries, and where: most of it neutral, one brand color, status hues kept for status.

**1 brand color · neutrals for most of the screen · status hues for status only · every color a role or a step**

## Where a color comes from

Reach for the first that fits. Each follows the theme and both color modes.

| Name | Value | Use |
|---|---|---|
| `Roles` | bg-card · text-muted-foreground · bg-primary | Surfaces, text and actions. Most of every screen. |
| `Status` | destructive · success · tone-warning · tone-info | An outcome or a risk, and nothing else. |
| `Tones` | tone-1 · tone-2 · tone-3 | Categories the product defines: plans, series, kinds of content. |
| `Generated palette` | tone="teal" · bg-blue-100 text-blue-800 | Tags, avatars, labels and illustration that need more colors than three tones. |
| `Chart series` | chart-1 … chart-8 | Series that name no color take these in order. |

## A screen's share of color

A starting point for a screen that reads flat or busy, not a target. Strong products sit at both ends: Mercury's home is 0.3% saturated color and Revolut's is about half the screen. What they share is that the color has one job. Choose the posture for this product, quiet with color for state and the one action, or a brand color carried with conviction in one place, and do not take the quiet end by default.

| Name | Value | Use |
|---|---|---|
| `Neutral` | most of it | The page, surfaces and body text: background, card, foreground. |
| `Supporting` | the rest | Quieter fills and secondary text: muted, secondary, border, muted-foreground. |
| `Accent` | a few percent at most | The brand color, on what the screen is for: the one primary action, an on-state, one focal element. Rare enough that it reads as a signal. Selected navigation is a neutral fill. |

## Rules

1. **Most of a screen is neutral. Saturated color goes where attention should land.** A bright color that looks good as a swatch is tiring across a whole screen, and an accent used everywhere stops pointing at anything. *Measured by sable inspect: saturated-share.*
2. **One brand color. Everything else is a neutral, a status color or a category color.** People learn one color as the product's. A second and third brand color compete with it and with the status colors.
3. **The color that marks an action marks only actions.** When the theme's primary is a color, a heading or decorative icon painted with it looks clickable. Decoration takes a tone or a palette family. *Measured by sable inspect: action-colour-heading.*
4. **Red and green belong to status. A category on a screen that shows status takes another family.** A red tag beside a failed row reads as a second error, and a green one as a pass, whatever the label says.
5. **Pick a role or a step. Never invent a shade.** A lighter blue for a background or a darker one for hover already exists as a step that follows the theme and the mode. A hand-mixed hex follows neither. *Enforced by sable-lint: inline-color, palette-ref.*
6. **Hierarchy survives grayscale.** If the primary action and the focal point disappear when the screen is turned gray, color is doing the work that size, weight, space and contrast should share. Check it on the rendered screen with filter: grayscale(1) on the root. *Measured by sable inspect: hue-only-action.*
7. **A preset's neutrals lean toward its brand hue.** Pure gray looks out of place beside a strong brand color. Give background, card, muted, border and foreground a little of the brand's hue (warm with warm, cool with cool); the generated neutral family and the shadows follow them.
8. **Dark mode is authored, not inverted. The page is a dark gray, surfaces lighten as they rise, and a fill moves its lightness and keeps its hue.** Pure black leaves no room below the page for a shadow and none above it for a step. Sable keeps tones vivid in dark mode instead of desaturating them: label-contrast holds the labels, and the -mark tokens lift color that carries no text. *Enforced by contrast.test.ts; sable-lint: label-contrast, color-modes warning.*
9. **On a colored fill, every line of text takes the fill's own ink (bg-primary with text-primary-foreground). Rank the lines by size, weight and space. A large colored area that needs a quieter ink is a ColorScope.** text-muted-foreground is tuned for the page, card, muted and popover surfaces. On bg-primary it measures 1.1:1 to 3:1 in every bundled theme. Fading the fill's ink is no way round it: a label pair may sit just above 4.5:1, so at 80% it can fail. ColorScope works out a secondary ink that holds 4.5:1 on its own ground. *Measured by sable inspect: quiet-ink-on-fill.*
10. **Judge a color where it is used, in every mode the app ships.** The same gray reads lighter on black than on white, and an orange changes beside blue. A swatch or a token report says nothing about the rendered screen.

## Never

- **Never:** A color wash on every card, or a different hue for every section. **Instead:** Neutral surfaces, with color on the one element each view is for. When everything is colored, nothing is emphasized.
- **Never:** text-primary or bg-primary on a heading, a decorative icon or an illustration. **Instead:** text-foreground for the heading; a tone or a palette family for decoration. Primary says 'do this'. Spent on decoration, it no longer tells the reader where they can act.
- **Never:** tone="red" or tone="green" for a category that sits near real status. **Instead:** Another family (teal, blue, purple, pink, orange), and the status tones for status. Red and green carry meaning before the label is read.
- **Never:** A pure black page, or pure gray neutrals under a saturated brand color, in a preset. **Instead:** A dark gray page (the bundled themes sit at 14–22% lightness) and neutrals carrying a little of the brand hue. Black flattens the surface ladder; untinted gray makes the brand color look pasted on. *Measured by sable inspect: black-page.*
- **Never:** Lowering a tone's chroma in dark mode to calm it. **Instead:** Keep the hue and chroma and move the lightness; use the -mark token on bars, dots and washes. A desaturated status color on a dark surface turns to mud. The contrast gates already hold the pairs that carry text.

## Details

### A category tag beside status

```tsx
// before
<Badge tone="red">Marketing</Badge>
// after
<Badge tone="purple">Marketing</Badge>
```

Red beside a status column reads as a failure. Purple classifies without claiming an outcome.

### A section heading

```tsx
// before
<h2 className="text-heading-2 text-primary">Usage</h2>
// after
<h2 className="text-heading-2 text-foreground">Usage</h2>
```

Under a colored primary the heading looked like a link. Ink is the heading color in every theme.

## Lint examples

### `inline-color`

**Keep literal colors in the theme**

```tsx
// before
<p style={{ color: "#334155" }}>Inbox</p>
// after
<p className="text-foreground">Inbox</p>
```

A color pasted into a screen stays fixed when the theme changes. Give it a role so every preset can supply its own value.

### `palette-ref`

**Choose a color by its purpose**

```tsx
// before
<span className="text-zinc-500">Draft</span>
// after
<span className="text-muted-foreground">Draft</span>
```

A numbered shade has no information about the surface beneath it. Semantic colors can adjust when someone switches modes.

### `raw-black-white`

**Use theme colors for surfaces and text**

```tsx
// before
className="bg-white text-black"
// after
className="bg-card text-card-foreground"
```

Hard-coded black and white can leave a bright panel in a dark interface. Pair each surface with its intended text color.

### `tailwind-color-alias`

**Read the active theme in CSS**

```tsx
// before
color: var(--color-foreground);
// after
color: var(--foreground);
```

A generated color alias can retain the default theme’s value inside a different preset. Read the semantic property directly.

### `highlight-as-ink`

**Pair a highlight with its text color**

```tsx
// before
className="text-highlight"
// after
className="bg-highlight text-highlight-foreground"
```

A highlight is a background. Its matching foreground keeps text readable across pale and saturated presets.

### `unknown-token`

**Check color token names**

```tsx
// before
className="bg-highlighte"
// after
className="bg-highlight"
```

A typo in a tone, overlay or highlight utility can leave it without a generated style. Check the name against the installed token list.

**Related:** `sable docs token-intent` · `sable docs surfaces` · `sable docs accessibility` · `sable docs color-mode` · `sable token palette`
