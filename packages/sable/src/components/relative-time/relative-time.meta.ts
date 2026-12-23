import type { ComponentMeta } from "../../lib/meta"

export const relativeTimeMeta: ComponentMeta = {
	name: "RelativeTime",
	summary:
		"A human relative timestamp (e.g. \"3 minutes ago\") that reveals the full absolute date/time on hover or focus. Renders a native <time> element wrapped in our Tooltip; the absolute time is formatted with date-fns format(date, 'PPpp') (e.g. \"Apr 29, 2025, 4:05:12 PM\").",
	status: "stable",
	keywords: [
		"relative time",
		"timestamp",
		"time ago",
		"date",
	],
	usage: {
		description: "Use RelativeTime to show recent activity or timestamps in conversational relative language.",
		bestPractices: [
			{
				guidance: "do",
				description: "Use it for feeds, audit summaries, comments, and activity streams.",
			},
			{
				guidance: "do",
				description: "Use format=\"short\" in dense rows (a table column, a list row's trailing edge, a feed's meta line): \"20h\", \"3d\", \"now\". Keep the long form in running text, where \"20h\" reads as a duration.",
			},
			{
				guidance: "do",
				description: "Expose the exact timestamp when precision matters.",
			},
			{
				guidance: "dont",
				description: "Do not use RelativeTime as the only date format for legal, billing, or audit-critical records.",
			},
			{
				guidance: "dont",
				description: "Do not server-render it without passing now. \"2 minutes ago\" computed on the server differs from the client's value; pass the same now (a request timestamp from your loader) to both renders so they agree. Without now the <time> suppresses the hydration warning and the words drift as the page sits open.",
			},
		],
	},
	related: {
		components: [
			"InlineStatus",
			"Table",
		],
	},
	props: [
		{
			name: "date",
			type: "Date | string | number | null | undefined",
			description:
				"The instant to render. Accepts a Date, an ISO/parseable string, or an epoch number (ms). Coerced to a Date for date-fns. A value that does not parse renders as its own text, with no tooltip and no dateTime, instead of throwing. null or undefined (a record with no timestamp) renders nothing.",
		},
		{
			name: "now",
			type: "Date | number",
			default: "Date.now()",
			description:
				"The instant \"ago\" is measured from. Pass the same value on the server and the client so both render the same words and the page hydrates cleanly; leave it out to measure from the reader's clock.",
		},
		{
			name: "format",
			type: '"long" | "short"',
			default: '"long"',
			description:
				"long is a sentence (\"about 20 hours ago\"). short is for dense rows: \"now\", \"5m\", \"20h\", \"3d\", \"2w\", \"4mo\", \"2y\", and \"in 3d\" for a time ahead. Whole units, rounded down, never wrapping. The full date stays in the tooltip, and a screen reader hears the long form.",
		},
		{
			name: "locale",
			type: "Locale (date-fns)",
			default: "en-US",
			description:
				"A date-fns locale for the relative words and the absolute time in the tooltip (import { fr } from \"date-fns/locale\").",
		},
		{
			name: "className",
			type: "string",
			description:
				"Merged onto the <time> trigger element (the visible relative label).",
		},
		{
			name: "...time props",
			type: "Omit<ComponentPropsWithRef<\"time\">, \"dateTime\" | \"children\">",
			description:
				"Remaining native <time> attributes pass through to the trigger. dateTime is set automatically from the parsed ISO value.",
		},
	],
	tokensUsed: ["popover", "popover-foreground", "border", "ring"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Root",
			why: "It is a word in a line of text and arrives with that line.",
		},
		{
			slot: "response",
			recipe: "none",
			part: "Root",
			why: "The only hover change on the timestamp is a dotted underline, and text-decoration-line is discrete: CSS cannot tween it, so a transition here would animate nothing and imply the snap had been handled.",
		},
		{
			slot: "response",
			recipe: "motion-pop",
			part: "Tooltip",
			why: "The pointer's real answer is the absolute time, which arrives in a Tooltip on its own fast pop. That short entrance is what makes the full date read as belonging to the word under the cursor.",
		},
		{
			slot: "transition",
			recipe: "none",
			part: "Root",
			why: "The label does not tick: it is computed when the component renders, so it never changes in front of the reader. A timestamp rolling from one minute to two would pull the eye off the content it dates.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "A timestamp has nothing to wait for.",
		},
	],
	a11y: [
		"Renders a semantic <time> element with a machine-readable dateTime (ISO) attribute.",
		"The <time> carries tabIndex=0 (it is not focusable natively), so the absolute time — exposed via Base UI's Tooltip, which opens on keyboard focus as well as hover and wires aria-describedby — is reachable from the keyboard.",
		"It inherits the type size of the surrounding text rather than setting its own, so it sits inside a meta row or message header without changing tier.",
		"format=\"short\" hides its abbreviation from assistive tech and gives it the long phrase instead, so \"20h\" is heard as \"about 20 hours ago\".",
		"Wrap the page or a group in <TooltipProvider> to share open/close delays.",
		"Relative phrasing is supplementary; the dateTime attribute remains the canonical machine value.",
	],
	examples: [
		{
			label: "Basic",
			code: "<TooltipProvider><RelativeTime date={new Date()} /></TooltipProvider>",
		},
		{
			label: "From an ISO string",
			code: '<TooltipProvider><RelativeTime date="2025-04-29T16:05:12Z" /></TooltipProvider>',
		},
		{
			label: "Short, for a dense row",
			code: '<TooltipProvider><RelativeTime format="short" date={deploy.createdAt} className="text-caption text-muted-foreground" /></TooltipProvider>',
		},
		{
			label: "Server-rendered, measured from the request",
			code: "<TooltipProvider><RelativeTime date={post.createdAt} now={requestTime} /></TooltipProvider>",
		},
	],
}
