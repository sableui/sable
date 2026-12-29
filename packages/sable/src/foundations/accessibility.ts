import type { Foundation } from "./types"

const accessibility: Foundation = {
	slug: "accessibility",
	title: "Accessibility",
	summary:
		"Sable's components ship accessible behavior from Base UI. These rules cover what an app composing them still has to get right.",
	headline: "WCAG AA · 44px touch targets · visible focus · reduced motion · logical properties",
	vocabularies: [
		{
			title: "Floors",
			terms: [
				{ name: "Contrast", value: "4.5:1 text · 3:1 UI and large text", use: "Every semantic text/surface pair is checked per theme by contrast.test.ts." },
				{ name: "Hit area", value: "44×44px on touch · 24×24px floor", use: "A control that stands alone (a dialog's close, a banner's dismiss, a code block's copy, a carousel's arrows) grows its target to 44px under a coarse pointer without moving layout (hit-target, or lib/hit-target's hitTargetTouch inside components). Controls packed in a row (pagination numbers, calendar days, chips, tree disclosures) keep the WCAG 2.5.8 24px floor: their pitch sets their target, and a 44px slop would steal taps from the neighbor." },
				{ name: "Focus", value: "ring-2 ring-ring, full opacity", use: "Sable already draws it on every component and every plain element; an app adds nothing. A text field focused by a click or tap colors its own edge instead of drawing the ring, unless it is invalid or the reader asked for more contrast. Under forced colors, where every box-shadow ring is dropped, styles.css puts a 2px Highlight outline on :focus-visible instead." },
				{ name: "Mobile input text", value: "≥ 16px", use: "iOS Safari zooms the page on focus below it." },
				{ name: "Reduced motion", value: "--motion-scale: 0", use: "Transitions resolve instantly; loaders hold their first frame." },
			],
		},
	],
	rules: [
		{
			rule: "Use the component, not a div with a click handler.",
			why: "Base UI supplies roles, keyboard handling and focus management. A clickable div has none of them.",
		},
		{
			rule: "Every control has an accessible name.",
			why: "Icon-only buttons take aria-label. Fields take a <Label> through <Field>, which also wires aria-describedby and aria-invalid.",
		},
		{
			rule: "A live region exists before it has anything to say.",
			why: "Render role=\"status\" empty from the start and swap its text. A region inserted together with its content is announced inconsistently.",
		},
		{
			rule: "On client-side navigation, update document.title and move focus to the new view's h1.",
			why: "Route changes are silent to assistive technology unless the app announces them. AppShell supplies the skip link and landmarks; the app does the rest.",
		},
		{
			rule: "Keep submit enabled; validate on submit and focus the first invalid field.",
			why: "A disabled submit hides why it is disabled. Focus is the only way a screen-reader user finds the error.",
		},
		{
			rule: "Use logical properties: ms-/me-/ps-/pe-/text-start/inset-inline-*.",
			why: "Flex and grid mirror for free under dir=\"rtl\"; hand-positioned elements do not.",
			enforcedBy: "design-lint: physical-direction (ratchet)",
		},
		{
			rule: "Decorative layers over content take pointer-events-none and aria-hidden.",
			why: "Scrims, glows and fades otherwise swallow clicks on the controls beneath.",
		},
		{
			rule: "Check focus and disabled states under forced-colors: active.",
			why: "Windows High Contrast overrides ring colors and erases opacity-based disabled styling.",
		},
	],
	noGos: [
		{
			never: "Color as the only signal (a red border with no message).",
			instead: "Color plus text or an icon.",
			why: "Roughly 1 in 12 men cannot tell red from green.",
		},
		{
			never: "A global `:focus-visible` rule in app CSS (`:focus-visible { outline: … }`, `*:focus { outline: none }`).",
			instead: "Nothing. Sable draws focus on components and plain elements. To change the color, set `--ring`; for one custom control, style that control.",
			why: "Unlayered app CSS beats Sable's layered utilities, so every component draws the app's outline and its own ring. Removing outlines globally leaves plain elements with no focus at all.",
			enforcedBy: "sable-lint: global-focus-style",
		},
		{
			never: "Opacity on the focus ring.",
			instead: "ring-ring at full opacity; tune the token in the theme.",
			why: "A faded ring loses the contrast the theme tested.",
			enforcedBy: "sable-lint: faded-focus-ring",
		},
		{
			never: "A brand or status fill retuned under its old label — dark ink on a bright red that passes 4.5:1 at APCA Lc 42.",
			instead: "A label that clears 4.5:1 and APCA Lc 60 in both modes. Move the fill's lightness, not its hue, keeping the ink its color takes. A status color on a surface is its own token (`--destructive-text`), so the fill can move freely.",
			why: "The ratio alone passes labels that read muddy. A deliberate brand pair is allowed with a recorded reason (lint disable or preset exceptions).",
			enforcedBy: "sable-lint: label-contrast",
		},
		{
			never: "A label fill painted on a mark that carries no text — a meter, a segmented bar, a status dot, a chart series, a soft tint.",
			instead: "The color's `-mark` token (`bg-success-mark`, `bg-tone-warning-mark/15`): the same hue lifted and saturated, held to 2:1 on the page. Text contrast is for text; a graphic owes visibility, and 3:1 (WCAG 1.4.11) only when it is the sole carrier of its meaning.",
			why: "A fill is pinned dark enough for a white label. On a bar or dot with nothing to label, that darkness only reads as mud: a brown warning, a forest-green success.",
		},
		{
			never: "Blocking paste, or type=\"number\" for codes and card numbers.",
			instead: "type=\"text\" inputMode=\"numeric\" with the right autocomplete.",
			why: "Blocking paste breaks password managers; number inputs scroll-change identifiers.",
		},
		{
			never: "forced-color-adjust: none to 'fix' high-contrast mode.",
			instead: "Let the system colors apply; verify the result.",
			why: "It removes the user's chosen colors exactly where they need them.",
		},
		{
			never: "outline: none without a replacement that survives forced colors.",
			instead: "focus-visible:outline-hidden with focus-visible:ring-2 ring-ring. outline-hidden is a transparent outline that forced colors paint; a ring alone is a box-shadow, which they drop.",
			why: "Keyboard users lose their place. styles.css restores an outline on :focus-visible under forced colors as a backstop, but a custom focus treatment in an app should not depend on it.",
		},
	],
	details: [
		{
			lintId: "placeholder-link",
			title: "Give links a destination",
			why: "An empty link can reload the page or jump to the top. Link to the destination or use Button to perform an action.",
			before: '<a href="#">Privacy</a>',
			after: '<a href="/privacy">Privacy</a>',
		},
		{
			lintId: "removed-focus-indicator",
			title: "Keep keyboard focus visible",
			why: "Tab to the first and last items in a scrolling area. If an edge cuts off the focus ring, leave space for it or use an inset ring.",
			before: '<a href="/help" className="outline-none">Help</a>',
			after: '<a href="/help" className="motion-interactive focus-visible:ring-2 focus-visible:ring-ring">Help</a>',
		},
		{
			lintId: "unnamed-navigation",
			title: "Name navigation landmarks",
			why: "People using a screen reader can jump straight to the right set of links when each navigation landmark has a descriptive name.",
			before: '<nav>{sections}</nav>\n<SideNav>{items}</SideNav>',
			after: '<nav aria-label="Sections">{sections}</nav>\n<SideNav aria-label="Settings">{items}</SideNav>',
		},
		{
			lintId: "multiple-current-pages",
			title: "Mark the current page in each navigation",
			why: "SideNavItem sets aria-current when active. Derive the active item from the route so it stays correct on direct entry and after Back.",
			before: '<SideNav aria-label="Settings">\n  <SideNavItem label="Profile" active />\n  <SideNavItem label="Security" active />\n</SideNav>',
			after: '<SideNav aria-label="Settings">\n  {pages.map(page => (\n    <SideNavItem key={page.href} label={page.title}\n      active={pathname === page.href}\n      render={<a href={page.href} />} />\n  ))}\n</SideNav>',
		},
		{
			lintId: "unlabeled-field",
			title: "Give each field a label",
			why: "A placeholder disappears when you type. A linked label stays visible and lets you click the text to focus the field.",
			before: "<Input placeholder=\"Display name\" />",
			after: "<Field label=\"Display name\">\n  <Input placeholder=\"Nova Reed\" />\n</Field>",
		},
		{
			lintId: "unnamed-icon-button",
			title: "An icon-only button",
			before: '<Button size="icon"><Icon name="xmark" /></Button>',
			after: '<Button size="icon" aria-label="Close"><Icon name="xmark" /></Button>',
			why: "Without a name, a screen reader announces only 'button'.",
		},
		{
			lintId: "disabled-zoom",
			title: "Let people zoom in",
			why: "A viewport that caps zoom at the starting scale can keep someone from enlarging small text. Set the initial scale and leave zoom available.",
			before: "<meta name=\"viewport\"\n  content=\"initial-scale=1, user-scalable=no\">",
			after: "<meta name=\"viewport\"\n  content=\"width=device-width, initial-scale=1\">",
		},
		{
			lintId: "clickable-static",
			title: "Make actions work from the keyboard",
			why: "A click handler on a div gives keyboard users no way to reach the action. Button handles focus, Enter and Space.",
			before: "<div onClick={save}>Save</div>",
			after: "<Button onClick={save}>Save</Button>",
		},
		{
			lintId: "faded-focus-ring",
			title: "Keep the focus ring at full contrast",
			why: "A translucent ring can disappear against its background. The theme sets the focus color for both light and dark surfaces.",
			before: "className=\"ring-2 ring-ring/40\"",
			after: "className=\"ring-2 ring-ring\"",
		},
		{
			title: "A status that announces",
			before: '{saved && <p role="status">Saved</p>}',
			after: '<p role="status">{saved ? "Saved" : ""}</p>',
			why: "The region is in the accessibility tree before its text changes, so the change is announced.",
		},
	],
	related: ["typography", "motion", "sable component <Name> --a11y"],
}

export default accessibility
