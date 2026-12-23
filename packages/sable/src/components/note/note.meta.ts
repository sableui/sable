import type { ComponentMeta } from "../../lib/meta"

export const noteMeta: ComponentMeta = {
	name: "Note",
	summary:
		"Callout / admonition box. Its tone follows the shared status-tone vocabulary (neutral/info/success/warning/destructive), pairing a soft tone fill with a matching leading icon. Optional title.",
	status: "stable",
	keywords: [
		"note",
		"callout",
		"admonition",
		"warning",
		"caveat",
		"hint",
		"context",
	],
	usage: {
		description:
			"Use Note for helpful supporting information that should sit near the relevant content — including a caveat or warning attached to a form, a dialog, or a section. It is the in-context callout; Banner is the page-level strip.",
		bestPractices: [
			{
				guidance: "do",
				description: "Use it for tips, caveats, or secondary context that improves understanding.",
			},
			{
				guidance: "do",
				description:
					"Reach for Note rather than Banner when the message qualifies something on the page — a warning inside a dialog, a caveat above a submit button. Banner is a full-width announcement strip for page- or app-level state; inside a form it reads as a slab, and its soft fill carries no border or tone-colored icon, so the severity stops being visible.",
			},
			{
				guidance: "do",
				description: "Keep tone calm and concise so the note does not compete with primary content.",
			},
			{
				guidance: "do",
				description:
					"When the reader can resolve the state, put the remedy in the box. `action` is a small underlined link, for a pointer such as \"Read the docs\" or a light retry. `actions` takes one or two `size=\"sm\"` Buttons, for a remedy that is the page's own next step (\"Raise limit to $675\"). A Button placed under the Note instead reads as belonging to whatever comes next.",
			},
			{
				guidance: "do",
				description:
					"In `actions`, use the primary Button and `variant=\"outline\"`. `secondary` is a solid pale fill and looks like a hole in the tint. If the page already has its one primary button, make both outline.",
			},
			{
				guidance: "dont",
				description:
					"Do not use Note for state the whole page or app is in (an outage, an offline session, a blocked account) — that is Banner — or for a message tied to one field, which is the field's own error text.",
				instead: ["Banner"],
			},
			{
				guidance: "dont",
				description:
					"Do not give a Note more than two buttons, or two that weigh the same. A remedy and a way to put it off is a callout; a set of options is a decision, which belongs in the page or a Dialog.",
			},
			{
				guidance: "dont",
				description: "Do not stack several in a row. Three notes together are a wall of asides; if everything is called out, nothing is.",
			},
		],
	},
	related: {
		components: ["Banner", "InlineStatus", "EmptyState", "Button"],
	},
	props: [
		{
			name: "action",
			type: "{ label: string; onClick?: () => void; href?: string }",
			description:
				"A quiet remedy, rendered as a small underlined link below the body and aligned to the text column. It is data, not a slot, so Note owns the placement, weight, ink and motion. For a real Button, use `actions`. Use onClick for an in-place action (renders a button, no glyph) or href for a link (renders an anchor with a trailing chevron) — the chevron means navigate, so it appears only when the action genuinely goes somewhere.",
		},
		{
			name: "actions",
			type: "ReactNode",
			description:
				"One or two `size=\"sm\"` Buttons inside the box, under the body and on the text column, when the remedy is the thing to do next. Primary and `outline` read on every tone. Used with `action`, the link follows the buttons on the same row.",
		},
		{
			name: "tone",
			type: '"neutral" | "info" | "success" | "warning" | "destructive"',
			default: '"info"',
			description:
				"Severity tone — drives the border, fill, and leading icon color/name. The shared status-tone vocabulary (STATUS_TONES).",
		},
		{
			name: "title",
			type: "string",
			description: "Optional bold lead-in rendered above the body (text-title-sm).",
		},
		{
			name: "icon",
			type: "string | ReactNode | null",
			description:
				"Override the variant glyph: a string swaps the icon name (keeping the tone color), a ReactNode replaces it, null removes it; omit for the variant default.",
		},
	],
	variants: {
		tone: ["neutral", "info", "success", "warning", "destructive"],
	},
	tokensUsed: [
		"foreground",
		"border",
		"muted",
		"muted-foreground",
		"tone-info",
		"tone-warning",
		"success",
		"destructive",
		"destructive-mark",
		"success-mark",
		"tone-warning-mark",
		"tone-info-mark",
	],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Root",
			why: "A note is part of the content it annotates and renders with it. A callout that animated in would pull the eye before the reader has reached it in the flow.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Action",
			why: "The action's focus ring eases in, and its underline thickens on hover. Inside a block of guidance, that is what separates the one thing to do from the prose around it.",
		},
		{
			slot: "response",
			recipe: "motion-press",
			part: "Action",
			why: "A note's action usually navigates or opens something; the small settle on press is the only confirmation before the next surface paints.",
		},
		{
			slot: "transition",
			recipe: "none",
			part: "Root",
			why: "A note has no states to move between: its tone is fixed when it renders. A note that changes tone is a new message, and should arrive as one.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "Static guidance. Work in progress belongs in a Progress or a Spinner, not in a callout.",
		},
	],
	a11y: [
		'Rendered with role="note" so assistive tech can announce it as an aside.',
		"Color is never the sole signal — the leading icon and optional title reinforce severity.",
	],
	examples: [
		{
			label: "Info",
			code: "<Note tone=\"info\">Reports refresh every hour.</Note>",
		},
		{
			label: "With title",
			code: '<Note tone="warning" title="Low balance">Add credits before your next export.</Note>',
		},
		{
			label: "Warning with a remedy, inside a dialog",
			code: '<Note tone="warning" action={{ label: "Unload chat model", onClick: unloadChatModel }}>gemma-4 is holding VRAM — generating now may be slow or fail.</Note>',
		},
		{
			label: "With buttons",
			code: `<Note
	tone="destructive"
	title="Figma was declined for $135.00 on Dec 21"
	actions={
		<>
			<Button size="sm" onClick={raiseLimit}>Raise limit to $675</Button>
			<Button size="sm" variant="outline" onClick={pauseCard}>Pause the card</Button>
		</>
	}
>
	3 new seats took this card past its $600 monthly limit. Figma will try again on Dec 24.
</Note>`,
		},
		{
			label: "Custom icon",
			code: '<Note tone="neutral" icon="lock">Pricing cannot be changed after an order is placed.</Note>',
		},
	],
}
