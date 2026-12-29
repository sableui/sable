# Accessibility

Sable's components ship accessible behavior from Base UI. These rules cover what an app composing them still has to get right.

**WCAG AA · 44px touch targets · visible focus · reduced motion · logical properties**

## Floors

| Name | Value | Use |
|---|---|---|
| `Contrast` | 4.5:1 text · 3:1 UI and large text | Every semantic text/surface pair is checked per theme by contrast.test.ts. |
| `Hit area` | 44×44px on touch · 24×24px floor | A control that stands alone (a dialog's close, a banner's dismiss, a code block's copy, a carousel's arrows) grows its target to 44px under a coarse pointer without moving layout (hit-target, or lib/hit-target's hitTargetTouch inside components). Controls packed in a row (pagination numbers, calendar days, chips, tree disclosures) keep the WCAG 2.5.8 24px floor: their pitch sets their target, and a 44px slop would steal taps from the neighbor. |
| `Focus` | ring-2 ring-ring, full opacity | Sable already draws it on every component and every plain element; an app adds nothing. A text field focused by a click or tap colors its own edge instead of drawing the ring, unless it is invalid or the reader asked for more contrast. Under forced colors, where every box-shadow ring is dropped, styles.css puts a 2px Highlight outline on :focus-visible instead. |
| `Mobile input text` | ≥ 16px | iOS Safari zooms the page on focus below it. |
| `Reduced motion` | --motion-scale: 0 | Transitions resolve instantly; loaders hold their first frame. |

## Rules

1. **Use the component, not a div with a click handler.** Base UI supplies roles, keyboard handling and focus management. A clickable div has none of them.
2. **Every control has an accessible name.** Icon-only buttons take aria-label. Fields take a <Label> through <Field>, which also wires aria-describedby and aria-invalid.
3. **A live region exists before it has anything to say.** Render role="status" empty from the start and swap its text. A region inserted together with its content is announced inconsistently.
4. **On client-side navigation, update document.title and move focus to the new view's h1.** Route changes are silent to assistive technology unless the app announces them. AppShell supplies the skip link and landmarks; the app does the rest.
5. **Keep submit enabled; validate on submit and focus the first invalid field.** A disabled submit hides why it is disabled. Focus is the only way a screen-reader user finds the error.
6. **Use logical properties: ms-/me-/ps-/pe-/text-start/inset-inline-*.** Flex and grid mirror for free under dir="rtl"; hand-positioned elements do not. *Enforced by design-lint: physical-direction (ratchet).*
7. **Decorative layers over content take pointer-events-none and aria-hidden.** Scrims, glows and fades otherwise swallow clicks on the controls beneath.
8. **Check focus and disabled states under forced-colors: active.** Windows High Contrast overrides ring colors and erases opacity-based disabled styling.

## Never

- **Never:** Color as the only signal (a red border with no message). **Instead:** Color plus text or an icon. Roughly 1 in 12 men cannot tell red from green.
- **Never:** A global `:focus-visible` rule in app CSS (`:focus-visible { outline: … }`, `*:focus { outline: none }`). **Instead:** Nothing. Sable draws focus on components and plain elements. To change the color, set `--ring`; for one custom control, style that control. Unlayered app CSS beats Sable's layered utilities, so every component draws the app's outline and its own ring. Removing outlines globally leaves plain elements with no focus at all. *Enforced by sable-lint: global-focus-style.*
- **Never:** Opacity on the focus ring. **Instead:** ring-ring at full opacity; tune the token in the theme. A faded ring loses the contrast the theme tested. *Enforced by sable-lint: faded-focus-ring.*
- **Never:** A brand or status fill retuned under its old label — dark ink on a bright red that passes 4.5:1 at APCA Lc 42. **Instead:** A label that clears 4.5:1 and APCA Lc 60 in both modes. Move the fill's lightness, not its hue, keeping the ink its color takes. A status color on a surface is its own token (`--destructive-text`), so the fill can move freely. The ratio alone passes labels that read muddy. A deliberate brand pair is allowed with a recorded reason (lint disable or preset exceptions). *Enforced by sable-lint: label-contrast.*
- **Never:** A label fill painted on a mark that carries no text — a meter, a segmented bar, a status dot, a chart series, a soft tint. **Instead:** The color's `-mark` token (`bg-success-mark`, `bg-tone-warning-mark/15`): the same hue lifted and saturated, held to 2:1 on the page. Text contrast is for text; a graphic owes visibility, and 3:1 (WCAG 1.4.11) only when it is the sole carrier of its meaning. A fill is pinned dark enough for a white label. On a bar or dot with nothing to label, that darkness only reads as mud: a brown warning, a forest-green success.
- **Never:** Blocking paste, or type="number" for codes and card numbers. **Instead:** type="text" inputMode="numeric" with the right autocomplete. Blocking paste breaks password managers; number inputs scroll-change identifiers.
- **Never:** forced-color-adjust: none to 'fix' high-contrast mode. **Instead:** Let the system colors apply; verify the result. It removes the user's chosen colors exactly where they need them.
- **Never:** outline: none without a replacement that survives forced colors. **Instead:** focus-visible:outline-hidden with focus-visible:ring-2 ring-ring. outline-hidden is a transparent outline that forced colors paint; a ring alone is a box-shadow, which they drop. Keyboard users lose their place. styles.css restores an outline on :focus-visible under forced colors as a backstop, but a custom focus treatment in an app should not depend on it.

## Details

### A status that announces

```tsx
// before
{saved && <p role="status">Saved</p>}
// after
<p role="status">{saved ? "Saved" : ""}</p>
```

The region is in the accessibility tree before its text changes, so the change is announced.

## Lint examples

### `placeholder-link`

**Give links a destination**

```tsx
// before
<a href="#">Privacy</a>
// after
<a href="/privacy">Privacy</a>
```

An empty link can reload the page or jump to the top. Link to the destination or use Button to perform an action.

### `removed-focus-indicator`

**Keep keyboard focus visible**

```tsx
// before
<a href="/help" className="outline-none">Help</a>
// after
<a href="/help" className="motion-interactive focus-visible:ring-2 focus-visible:ring-ring">Help</a>
```

Tab to the first and last items in a scrolling area. If an edge cuts off the focus ring, leave space for it or use an inset ring.

### `unnamed-navigation`

**Name navigation landmarks**

```tsx
// before
<nav>{sections}</nav>
<SideNav>{items}</SideNav>
// after
<nav aria-label="Sections">{sections}</nav>
<SideNav aria-label="Settings">{items}</SideNav>
```

People using a screen reader can jump straight to the right set of links when each navigation landmark has a descriptive name.

### `multiple-current-pages`

**Mark the current page in each navigation**

```tsx
// before
<SideNav aria-label="Settings">
  <SideNavItem label="Profile" active />
  <SideNavItem label="Security" active />
</SideNav>
// after
<SideNav aria-label="Settings">
  {pages.map(page => (
    <SideNavItem key={page.href} label={page.title}
      active={pathname === page.href}
      render={<a href={page.href} />} />
  ))}
</SideNav>
```

SideNavItem sets aria-current when active. Derive the active item from the route so it stays correct on direct entry and after Back.

### `unlabeled-field`

**Give each field a label**

```tsx
// before
<Input placeholder="Display name" />
// after
<Field label="Display name">
  <Input placeholder="Nova Reed" />
</Field>
```

A placeholder disappears when you type. A linked label stays visible and lets you click the text to focus the field.

### `unnamed-icon-button`

**An icon-only button**

```tsx
// before
<Button size="icon"><Icon name="xmark" /></Button>
// after
<Button size="icon" aria-label="Close"><Icon name="xmark" /></Button>
```

Without a name, a screen reader announces only 'button'.

### `disabled-zoom`

**Let people zoom in**

```tsx
// before
<meta name="viewport"
  content="initial-scale=1, user-scalable=no">
// after
<meta name="viewport"
  content="width=device-width, initial-scale=1">
```

A viewport that caps zoom at the starting scale can keep someone from enlarging small text. Set the initial scale and leave zoom available.

### `clickable-static`

**Make actions work from the keyboard**

```tsx
// before
<div onClick={save}>Save</div>
// after
<Button onClick={save}>Save</Button>
```

A click handler on a div gives keyboard users no way to reach the action. Button handles focus, Enter and Space.

### `faded-focus-ring`

**Keep the focus ring at full contrast**

```tsx
// before
className="ring-2 ring-ring/40"
// after
className="ring-2 ring-ring"
```

A translucent ring can disappear against its background. The theme sets the focus color for both light and dark surfaces.

**Related:** `sable docs typography` · `sable docs motion` · `sable component <Name> --a11y`
