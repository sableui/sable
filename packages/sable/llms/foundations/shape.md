# Shape

Radius signals what something is: tight on containers, full on actions. Nested corners stay concentric, and one edge treatment marks a boundary.

**7 radius steps · concentric nesting · 1 edge treatment per boundary**

## The radius ladder

Each step is 4px apart, so common insets land on a real step. Themes and the customizer retune every step together.

| Name | Value | Use |
|---|---|---|
| `rounded-none` | 0 | Full-bleed media. |
| `rounded-xs` | 4px | Tags, kbd, small inline marks. |
| `rounded-sm` | 8px | Inputs, menu items, list rows. |
| `rounded-md` | 12px | Popovers, menus, toasts. |
| `rounded-lg` | 16px | Cards, dialogs, sheets. |
| `rounded-xl` | 20px | Hero surfaces. |
| `rounded-full` | pill | Buttons (via --button-radius), avatars, pills, dots. |

## Edges

| Name | Value | Use |
|---|---|---|
| `border-border` | hairline | The default edge: inputs, cards, badges. |
| `border-border-strong` | hairline, higher contrast | Structural rules: table grids, section separators. |
| `border-border-floating` | faint, alpha | Every floating surface: popovers, menus, selects, tooltips, dialogs, sheets, toasts. Lighter than border; the shadow carries the elevation. |
| `ring-2 ring-ring` | 2px focus ring | Focus only. Never a thick border. |

## Rules

1. **Use the theme radius for spacing and nesting. Sable smooths the painted corners automatically.** Set --theme-corner-smoothing from 0 for standard round corners to 1 (the default) for squircles. At 1, rounded squares and rectangles use twice the nominal radius. Capsules use a gentler curve. Circles stay round and a zero radius stays square. Browsers without CSS corner-shape keep the original radii.
2. **Nested corners are concentric: inner radius = outer radius − inset. Write it as rounded-concentric-<outer>/<inset>, not a hardcoded step.** A 12px popover with 4px padding takes 8px items. The utility computes the subtraction from the live tokens, so the pair stays concentric when a theme or the customizer rescales the radius ladder; a hardcoded rounded-sm drifts.
3. **A list of rows inside a rounded popup uses popup-inset on the popup, rounded-popup-item on the rows and popup-bleed on a separator.** All three derive from the popup's radius: the inset grows to a third of it (never below --spacing(1), so density moves it too), the rows take what is left after the inset and the 1px border, and a separator bleeds by exactly the inset. A rounder look gets more room instead of rows that round into pills; the default ladder lands on a 4px inset and 7px rows. *Enforced by sable-lint: popup-separator-bleed.*
4. **A Button, Pill or Badge gets its look from a variant, never from override classes.** border, bg, rounded, ring and shadow classes on a component fight the variant's own hover, selected and focus states, and give one call site a look no other site can ask for. Use the variant that exists (Button variant="floating" over content, "on-color" on a fill; Pill appearance="outline"; Badge appearance and tone) or add one to the component. *Enforced by sable-lint: component-restyle.*
5. **The outer radius is always at least the inner radius.** If the inset is larger than the outer radius, square the inner element or step the container up.
6. **Never mix radii within one component.** A component reads as one object when its corners agree.
7. **Actions and containers differ in shape, and the theme says how.** Sable's own look sets pill actions against tighter containers, and the contrast itself says 'this is a control'. A direction with squarer actions sets --button-radius in its preset, and that is the rule for that product: the buttons then agree with each other and with the preset, never edited one by one.
8. **High-contrast outlines (selection, emphasis) are inset rings; hairline chrome is a border.** Rings anti-alias on rounded corners at any display scale; a 1px light border on dark snaps to the pixel grid and looks jagged.
9. **One edge treatment per boundary: a border, a ring or a shadow.** Stacking all three makes an edge heavier than the content it holds.
10. **A line that structures the screen is drawn at full strength: border-border for an edge, border-border-strong for the frames and rules a dense screen is read by. Never thin one with opacity.** A frame or divider a person has to look for is not doing its job, and a faint one reads as a rendering fault. Dark mode has no shadow to help, so the line is the whole of the separation. If a line feels too heavy at full strength, remove it and use space or a tonal step. *Measured by sable inspect: faint-structure.*
11. **Prefer a tonal step or space over a divider line.** The flattest thing that reads is best.

## Never

- **Never:** rounded-[10px] or any off-ladder radius. **Instead:** The ladder step for the role. Off-ladder radii cannot follow a theme or the customizer's radius control.
- **Never:** A card inside a card with the same radius. **Instead:** Flatten the inner one, or use rounded-concentric-*. Nested surfaces with equal corners look misaligned at every corner.
- **Never:** <Button className="rounded-full">, <Pill className="border bg-card">, a -mx-1 separator in a popup. **Instead:** The component's variant (add one if it is missing); popup-bleed for the separator. An override fights the component's own states and does not follow the radius ladder, the density or a theme. *Enforced by sable-lint: component-restyle, popup-separator-bleed.*
- **Never:** A thick colored stripe down one side of a rounded box (border-s-4 on a card, a callout or an alert). **Instead:** Note or Banner for a message; a tonal fill, a leading icon or a Badge for anything else. A square-edged quotation may keep a rule at its side. The stripe bends into the rounded corners and tapers off, so it reads as a rendering fault, and it says by color alone what an icon or a word would say to everyone. *Measured by sable inspect: side-stripe.*
- **Never:** border-2 for emphasis or focus. **Instead:** ring-2 ring-ring for focus; a tonal fill for emphasis. A thick border shifts layout and competes with the focus ring.

## Details

### Crisp selected outlines on dark surfaces

```tsx
// before
<button className="rounded-lg border border-foreground">
// after
<button className="rounded-lg ring-[1.5px] ring-foreground ring-inset">
```

A 1px high-contrast border on a rounded corner snaps unevenly at fractional device-pixel ratios (Windows 125%/150%) and reads as jagged, worst light-on-dark. A box-shadow ring is anti-aliased instead, and inset keeps it from changing the element's size. Keep hairline borders for low-contrast chrome, where the snapping is invisible.

### Concentric menu items

```tsx
// before
<div className="rounded-md p-1"><div className="rounded-md">Item</div></div>
// after
<div className="rounded-md popup-inset"><div className="rounded-popup-item">Item</div></div>
```

12px outer − 4px inset − the popup's 1px border = 7px rows at the default ladder (the border is part of the distance from the outer curve), and the utilities keep the subtraction right when a preset or the customizer rescales the radius or the density.

## Lint examples

### `component-restyle`

**Use a variant for the control’s appearance**

```tsx
// before
<Button className="bg-secondary">
  Cancel
</Button>
// after
<Button variant="secondary">Cancel</Button>
```

A custom fill can conflict with hover, focus and disabled states. The variant defines those states together.

### `popup-separator-bleed`

**Match separators to popup padding**

```tsx
// before
<Separator className="-mx-1" />
// after
<MenuSeparator />
```

A fixed negative margin leaves a gap when the menu’s padding changes. The menu separator already follows the popup inset.

**Related:** `sable docs surfaces` · `sable docs spacing` · `sable token radii`
