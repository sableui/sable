# Task: colour mode and themes

Sable has two independent switches, both set on `<html>`:

- **Colour mode**: light or dark, set by the `dark` class.
- **Design theme**: Sable or another preset, set by the `data-sable-theme`
  attribute. No attribute means the Sable theme.

## Light, dark and system

The Sable theme is designed dark-first, but `:root` carries the light values:
a page renders light until `.dark` is on `<html>`.

For a page that is always dark, put the class in the HTML:

```html
<html lang="en" class="dark">
```

For a page that follows the user, use `SableThemeProvider`. It stores the user's
preference (`light`, `dark` or `system`) in `localStorage`, resolves `system`
through `prefers-color-scheme`, and toggles `.dark` on `<html>`. Its default
preference is `system`; pass `defaultPreference="dark"` to open in dark until
the user chooses. Pair it with `ThemeSwitcher`:

```tsx
import { SableThemeProvider, ThemeSwitcher, useSableTheme } from "@sableui/react"

function ColorModeControl() {
	const { preference, setPreference } = useSableTheme()
	return <ThemeSwitcher value={preference} onValueChange={setPreference} />
}

export function App() {
	return (
		<SableThemeProvider defaultPreference="dark">
			<ColorModeControl />
		</SableThemeProvider>
	)
}
```

**The saved key carries the theme's name.** With Sable's own theme the
preference is stored under `sable-color-preference`. An app that sets
`defaultThemeId="parley"` stores it under `sable-color-preference:parley` (and
the theme under `sable-theme-id:parley`), so two apps on one origin do not
change each other. A script that sets the bare key in such an app changes
nothing, and its "dark" captures are light. Set the right key before the page
loads, then check that `<html>` has the `dark` class:

```js
localStorage.setItem("sable-color-preference:parley", "dark")
```

Ship both modes unless the brief rules one out, and review the app in each. In
a server-rendered app the provider applies the class after hydration, so render
`<SableThemeScript />` in `<head>`, with the same options as the provider, to
apply it before first paint ([nextjs.md](./nextjs.md)). A static `index.html`
can inline the same script as a string: `sableThemeScript()`.

## Large areas of colour in dark mode

Tokens carry small things across modes. A field of colour, a band or a large
card needs a decision for each mode, made while looking at both.

- **A large colour field is not the brightest thing on a dark page.** One
  build's band got brighter in dark mode and became a lamp. Give it a darker,
  less saturated value, or shrink it to an edge. Squint at the dark capture: the
  lead should still be the first thing seen.
- **A contrasting band needs its own dark value.** A dark band is structure on a
  light page and disappears on a dark one: a landing page's closing band
  measured 1.05:1 against the page and was gone. Raise it to a lighter
  surface, give it the brand colour, or mark it with a rule. Put it in an
  `--app-*` token with a value per mode.
- **One kind of object follows one mode everywhere.** White cards forced to
  `light` inside a dark section glared. If a thing keeps its colour in both modes
  (a sheet of paper, a printed ticket), it does so on every screen, a shade
  lower in dark.

## The browser's own chrome

On a phone the status bar and the browser toolbar take their colour from
`<meta name="theme-color">`. With one value, or none, a dark app sits under a
white bar. Give each mode the colour at the very top of the page (the header's
background, not the brand colour):

```html
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0b0b0c" />
```

Those follow the system. When the app switches mode itself, set the tag from
the mode the provider resolved:

```tsx
const BAR = { light: "#ffffff", dark: "#0b0b0c" }

function ThemeColor() {
	const { mode } = useSableTheme()
	useEffect(() => {
		for (const tag of document.querySelectorAll('meta[name="theme-color"]')) {
			tag.removeAttribute("media")
			tag.setAttribute("content", BAR[mode])
		}
	}, [mode])
	return null
}
```

Check it on a phone in both modes; a desktop browser does not show it.

## Alternate themes

`styles.css` carries the Sable theme only. Every other bundled theme is a
separate stylesheet, scoped to `[data-sable-theme="<id>"]`, that you import
after Sable's:

```css
@import "tailwindcss";
@import "@sableui/react/styles.css";
@import "@sableui/react/theme/prism.css"; /* one theme */
/* or every bundled theme, for a theme picker: */
/* @import "@sableui/react/themes.css"; */
```

Then select it: `setThemeId("prism")` from `useSableTheme()`, or
`<SableThemeProvider defaultThemeId="prism">`. `ThemeSelector` renders a picker
for the bundled themes. Load the fonts each theme declares (`registry.json →
themes.available[].fonts`); a theme names its families but ships no files.

**Symptom of forgetting the stylesheet:** `data-sable-theme` is set, nothing
matches it, and the page renders as the Sable theme with no error. `sable
doctor` fails with a `themes` check when the app selects a theme and imports no
theme CSS.

An app-owned preset works the same way: generate its scoped CSS with `sable
preset --css` and register it through `customThemes`. See
[using-presets.md](./using-presets.md).

## Without the provider

An app that owns this state elsewhere calls the same functions the provider
uses: `applySableColorMode("dark")` toggles the class, and
`applySableTheme("prism")` sets or clears the attribute. Both suppress
transitions for the switch, so controls snap to the new colours instead of
cross-fading.

Sable's components use no `dark:` utilities; the tokens change with the mode.
In your own code `dark:` follows the `dark` class, because Sable's stylesheet
declares the variant. Prefer a mode-aware token where one exists.
