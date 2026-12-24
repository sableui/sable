# ActionBar

**Status:** stable

The actions that finish a page or a step, pinned to the foot of whatever scrolls: a way back at the start, a short note, and one or two end actions. Opaque, with an edge that appears only while content is beneath it. It clears the home indicator, a BottomNav and a dock, and can sit in the flow from a breakpoint up.

**Keywords:** action bar, sticky footer, pinned actions, page foot, form footer, approve decline, decision bar, save bar, unsaved changes, wizard footer, back and continue, sticky button, call to action bar

## Usage

Use ActionBar when the way forward must stay in reach while the content scrolls: Back and Continue in a flow, Save on a long form, Approve and Decline on a phone. Before pinning it, look at what it will cover. A person deciding on a payment needs the amount, the account and the chart, so on a desktop put that decision in the record's header or side column (`staticFrom="lg"`) and pin it only on a phone.

### Best practices

- Do: Put one primary Button in `actions`, last, and make the others quieter. Label it with what happens, with the number: "Approve $22,480.00", "Import 48 companies".
- Do: Place it last in the column it follows, as a child of the element that holds all of that content. A sticky box travels only within its parent: inside a short side column, or in its own row of a one-column grid, it never pins (a development build says so in the console). For a page that is two columns on a desktop, use `flex flex-col lg:grid` and give the bar its place in the grid with `lg:col-start-2`.
- Do: Pass `max` with the same region name as the content when the bar spans a full-width page, so Continue ends on the content's edge. Use `bleed` instead when the bar sits inside a padded Page.
- Do: Use `note` for the fact that makes the button safe to press ("Nothing is imported until the last step.") or for why it is off. One line; an explanation belongs in the page.
- Don't: Pin a decision over its own evidence on a desktop, where there is room beside it. A reviewer who has to scroll the chart out from behind Approve has been asked to decide without it.
- Don't: Use it for moving around the app, or for a row of tools that act on a selection. → use **BottomNav**, **Toolbar**
- Don't: Use it inside a Dialog or Sheet that already has a footer for its actions. Two bars stack. → use **Dialog**, **Sheet**

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| Start | no | The way back: a ghost Button whose label sits on the content edge. |
| Note | no | One line in muted ink. Above the buttons when the bar is too narrow for both. |
| Actions | yes | One or two Buttons at the end edge, the primary last. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| actions | ReactNode | — | The end actions: one or two Buttons, one of them primary and last. Required. |
| start | ReactNode | — | The way back, at the start edge: a ghost Button. Its label is pulled onto the content edge. |
| note | ReactNode | — | One short line about what the action will do, or what stops it. Under 28rem wide it moves above the buttons; with no `start` and no `stretch` it stays beside a short action while there is room. |
| max | "prose" \| "form" \| "feed" \| "content" \| "wide" \| "full" \| string | — | The width of the page the bar runs across, by the name its Region or Page uses, with the page inset. For a bar that is a direct child of a full-width column. Leave it out inside a padded column. |
| bleed | boolean | false | For a bar inside a padded Page or Region: runs its surface out through the page inset to both edges, while the actions stay on the column. |
| stretch | boolean | false | Share the bar's width between the actions while it is under 28rem wide, so on a phone one action fills it. |
| staticFrom | "sm" \| "md" \| "lg" \| "xl" \| "2xl" | — | The viewport width from which the bar stops being pinned and sits where it is placed, with no surface, edge or padding. Left out, it is always pinned. |
| label | string | "Actions" | Names the group of actions for assistive tech. |
| ...div props | ComponentPropsWithRef<"div"> | — | Remaining <div> attributes pass to the root. |

## Tokens used

`background`, `border`, `muted-foreground`

## Motion

- **arrival** · Root · _no motion_ — It is part of the page from the first paint. A bar that slid in would suggest the actions had just become possible.
- **response** · Root · _no motion_ — The bar is a surface. Its Buttons bring their own response.
- **transition** · Edge · `motion-interactive` — The top edge fades in as content passes beneath the bar and out as the end is reached, so it is noticed as depth and not as a line switching on.
- **activity** · Root · _no motion_ — Return a promise from the Button's onClick and the Button shows the wait where the person pressed.

## Accessibility

- Renders a group named by `label`, not a footer landmark, because it belongs to the step or record above it.
- While pinned it sets the scroller's bottom scroll padding to its own height, so a field reached with Tab stops above the bar. A scroll padding the app has set inline is left alone.
- It comes after the content in the DOM, so focus reaches the actions once the content has been passed.
- On a phone it stands above BottomNav and pads for the home indicator only when nothing below it already does.

## Related

- Components: Button, ConfirmButton, Stepper, BottomNav, Toolbar, AppShell
- Patterns: FlowPage

## Examples

### A step in a flow

```tsx
import { ActionBar, Button, Region } from "@sableui/react"

<main className="flex min-h-dvh flex-col">
	<Region max="content" className="flex-1 py-10">{step}</Region>
	<ActionBar
		max="content"
		start={<Button variant="ghost" onClick={back}>Back</Button>}
		note="Nothing is imported until the last step."
		actions={<Button onClick={next}>Continue</Button>}
	/>
</main>
```

### A decision: pinned on a phone, beside the evidence on a desktop

```tsx
import { ActionBar, Button, Page } from "@sableui/react"

<Page max="wide">
	<div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
		{details}
		<ActionBar
			bleed
			stretch
			staticFrom="lg"
			className="lg:col-start-2 lg:row-start-1"
			note="Call Bramblewick on a number you already have."
			actions={
				<>
					<Button variant="secondary" onClick={decline}>Decline</Button>
					<Button onClick={approve}>Approve $22,480.00</Button>
				</>
			}
		/>
	</div>
</Page>
```

### Unsaved changes

```tsx
import { ActionBar, Button } from "@sableui/react"

<ActionBar
	bleed
	label="Unsaved changes"
	note="3 changes not saved"
	actions={
		<>
			<Button variant="ghost" onClick={discard}>Discard</Button>
			<Button onClick={save}>Save changes</Button>
		</>
	}
/>
```
