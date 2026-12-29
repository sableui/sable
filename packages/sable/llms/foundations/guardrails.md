# Guardrails

Look up a lint rule and find the example in its topic.

**Index of app checks and component examples**

## Rules

1. **Run `pnpm exec sable-lint` from your app.** It scans src and root HTML files by default. Pass files or directories to choose another scope. Use `pnpm exec sable-lint --rules` to see the checks in your installed version.
2. **Check the rendered interface too.** Source checks can miss values supplied at runtime. Test keyboard access, accessible names, zoom and reduced motion in the browser.

## Never

- **Never:** Suppress a check without a reason. **Instead:** Document an exception on the preceding line with `// design-lint-disable-next-line <rule-id> -- <reason>`. The linter rejects a missing reason.

## 42 worked examples

- [`decomposed-type`](./typography.md#decomposed-type) — Choose a type style by role · `sable docs typography`
- [`component-font-size`](./typography.md#component-font-size) — Let controls set their own text size · `sable docs typography`
- [`text-opacity`](./typography.md#text-opacity) — Secondary text without opacity · `sable docs typography`
- [`inline-color`](./color.md#inline-color) — Keep literal colors in the theme · `sable docs color`
- [`palette-ref`](./color.md#palette-ref) — Choose a color by its purpose · `sable docs color`
- [`raw-black-white`](./color.md#raw-black-white) — Use theme colors for surfaces and text · `sable docs color`
- [`tailwind-color-alias`](./color.md#tailwind-color-alias) — Read the active theme in CSS · `sable docs color`
- [`highlight-as-ink`](./color.md#highlight-as-ink) — Pair a highlight with its text color · `sable docs color`
- [`unknown-token`](./color.md#unknown-token) — Check color token names · `sable docs color`
- [`viewport-height`](./spacing.md#viewport-height) — Keep bottom actions in view · `sable docs spacing`
- [`unreserved-image`](./spacing.md#unreserved-image) — Reserve space for images · `sable docs spacing`
- [`control-height-override`](./spacing.md#control-height-override) — Choose a control size · `sable docs spacing`
- [`raw-control-height`](./spacing.md#raw-control-height) — Size controls with the density scale · `sable docs spacing`
- [`table-edge-padding`](./spacing.md#table-edge-padding) — Let the table set its outside edges · `sable docs spacing`
- [`component-restyle`](./shape.md#component-restyle) — Use a variant for the control’s appearance · `sable docs shape`
- [`popup-separator-bleed`](./shape.md#popup-separator-bleed) — Match separators to popup padding · `sable docs shape`
- [`floating-surface`](./surfaces.md#floating-surface) — Use a floating surface for a popup · `sable docs surfaces`
- [`surface-hover`](./surfaces.md#surface-hover) — Let hover follow the surface · `sable docs surfaces`
- [`hand-derived-surface`](./surfaces.md#hand-derived-surface) — Use a shared surface recipe · `sable docs surfaces`
- [`raw-z-index`](./surfaces.md#raw-z-index) — Use named layers for overlays · `sable docs surfaces`
- [`static-interactive`](./motion.md#static-interactive) — Give interactive states a transition · `sable docs motion`
- [`transition-all`](./motion.md#transition-all) — Animate only the properties that change · `sable docs motion`
- [`builtin-animate`](./motion.md#builtin-animate) — Keep loading animations responsive to user preferences · `sable docs motion`
- [`raw-duration`](./motion.md#raw-duration) — Use a shared duration · `sable docs motion`
- [`unknown-motion`](./motion.md#unknown-motion) — Use a duration or easing the theme defines · `sable docs motion`
- [`transition-colors`](./motion.md#transition-colors) — Use the shared color transition · `sable docs motion`
- [`hand-written-fade`](./scrolling.md#hand-written-fade) — Show a fade only where more content exists · `sable docs scrolling`
- [`unmanaged-overflow`](./scrolling.md#unmanaged-overflow) — A scrolling panel · `sable docs scrolling`
- [`placeholder-link`](./accessibility.md#placeholder-link) — Give links a destination · `sable docs accessibility`
- [`removed-focus-indicator`](./accessibility.md#removed-focus-indicator) — Keep keyboard focus visible · `sable docs accessibility`
- [`unnamed-navigation`](./accessibility.md#unnamed-navigation) — Name navigation landmarks · `sable docs accessibility`
- [`multiple-current-pages`](./accessibility.md#multiple-current-pages) — Mark the current page in each navigation · `sable docs accessibility`
- [`unlabeled-field`](./accessibility.md#unlabeled-field) — Give each field a label · `sable docs accessibility`
- [`unnamed-icon-button`](./accessibility.md#unnamed-icon-button) — An icon-only button · `sable docs accessibility`
- [`disabled-zoom`](./accessibility.md#disabled-zoom) — Let people zoom in · `sable docs accessibility`
- [`clickable-static`](./accessibility.md#clickable-static) — Make actions work from the keyboard · `sable docs accessibility`
- [`faded-focus-ring`](./accessibility.md#faded-focus-ring) — Keep the focus ring at full contrast · `sable docs accessibility`
- [`manual-button-spinner`](#manual-button-spinner) — Use the button’s loading state · `sable docs guardrails`
- [`hand-rolled-control`](#hand-rolled-control) — Use the control with built-in behavior · `sable docs guardrails`
- [`lookalike-control`](#lookalike-control) — Use Button for a link styled as an action · `sable docs guardrails`
- [`destructive-item-ink`](#destructive-item-ink) — Mark destructive menu actions with a variant · `sable docs guardrails`
- [`native-ui-import`](#native-ui-import) — Use Sable’s iOS adapter · `sable docs guardrails`

## Lint examples

### `manual-button-spinner`

**Use the button’s loading state**

```tsx
// before
<Button onClick={save}>
  {saving && <Spinner />} Save
</Button>
// after
<Button onClick={save} loading={saving}
  loadingLabel="Saving">Save</Button>
```

A spinner alone leaves the action enabled. The loading prop sets aria-busy and prevents another activation. Supply loadingLabel in both states to keep the width steady.

### `hand-rolled-control`

**Use the control with built-in behavior**

```tsx
// before
<button role="switch" aria-checked={on}
  onClick={() => setOn(!on)}>Alerts</button>
// after
<Field label="Alerts">
  <Switch checked={on} onCheckedChange={setOn} />
</Field>
```

Switch already handles keyboard input, focus and checked state. Setting a role alone leaves that work to the app.

### `lookalike-control`

**Use Button for a link styled as an action**

```tsx
// before
<a href="/plans" className="bg-primary">
  View plans
</a>
// after
<Button render={<a href="/plans" />}>
  View plans
</Button>
```

A link with a button fill can miss the control’s focus and sizing rules. The render prop keeps the link destination and the button styling.

### `destructive-item-ink`

**Mark destructive menu actions with a variant**

```tsx
// before
<MenuItem className="text-destructive">
  Delete
</MenuItem>
// after
<MenuItem variant="destructive">
  Delete
</MenuItem>
```

The destructive variant keeps the text and highlighted row legible when the pointer or keyboard moves over the action.

### `native-ui-import`

**Use Sable’s iOS adapter**

```tsx
// before
import { Navbar } from "konsta/react"
// after
import { IosNavbar } from "@sableui/react/ios"
```

The adapter supplies navigation and system controls for iOS prototypes. Use the regular Sable library for the rest of the screen.

**Related:** `sable docs auditing-an-app`
