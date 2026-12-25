import type { ComponentMeta } from "../../lib/meta"

export const logViewerMeta: ComponentMeta = {
	name: "LogViewer",
	summary:
		"A build, deploy or request log in its own scrolling frame: numbers, times and levels in columns, an error on a full-width band, following for a running stream, search, and copy for a line or the whole log. Opens at the first error.",
	status: "stable",
	keywords: [
		"log",
		"logs",
		"log viewer",
		"build log",
		"build logs",
		"deploy log",
		"request log",
		"log output",
		"log stream",
		"tail",
		"follow",
		"stdout",
	],
	usage: {
		description:
			"Use LogViewer for lines a machine wrote, in order: a build's output, a deploy, a service's requests. Give it the lines and it decides where to open, how to follow and what a phone shows.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Set `level` from your data. It inks the line, names it in words and puts an error on a band, and it is what lets a failed log open at the failure instead of at line 1.",
			},
			{
				guidance: "do",
				description:
					"Pass `follow` only while the work is running, for example `follow={status === \"building\"}`. The reader can scroll up to hold their place and return with one press.",
			},
			{
				guidance: "do",
				description:
					"Say what went wrong above the log, in a sentence with the fix. The log is the evidence; a person should not have to read it to learn that a variable is missing.",
			},
			{
				guidance: "do",
				description:
					"Keep `wrap` on for messages people read, and turn it off for output that lines up in columns. Put a status code, method or service in `tag` so it stays beside the time when a long path wraps.",
			},
			{
				guidance: "do",
				description:
					"Give each line an `id` when you drop old lines to cap a stream, so someone reading further up is not moved.",
			},
			{
				guidance: "dont",
				description:
					"Do not use it for source code or a command to copy.",
				instead: ["CodeBlock"],
			},
			{
				guidance: "dont",
				description:
					"Do not use it for what people did to a record, or for requests that each open, sort and compare by column.",
				instead: ["Timeline", "DataTable"],
			},
			{
				guidance: "dont",
				description:
					"Do not mark routine lines as warnings to add colour. When half the log is inked, the one line that matters is hidden again.",
			},
		],
	},
	related: {
		components: ["CodeBlock", "FilterBar", "FactList", "Timeline", "DataTable"],
	},
	props: [
		{ name: "label", type: "string", description: 'Names the scrolling region: "Build log". Required.' },
		{
			name: "lines",
			type: 'readonly { text: string; level?: "info" | "warning" | "error"; time?: string; tag?: string; number?: number; id?: string | number }[]',
			description:
				"The log, oldest line first. time is already formatted. tag is one short fact beside it, such as a status code. number defaults to the line's place and may repeat. id is a stable identity, needed only when old lines are dropped from the front and their numbers are missing or repeat. Text is plain: strip terminal colour codes first. Past 500 lines only those near the viewport are in the DOM.",
		},
		{ name: "lineNumbers", type: "boolean", default: "true", description: "Show line numbers. They are left out of selected and copied text." },
		{ name: "wrap", type: "boolean", default: "true", description: "Wrap long messages under themselves. false keeps each on one line and scrolls the log sideways." },
		{
			name: "follow",
			type: "boolean",
			default: "false",
			description: "Keep the newest line in view as lines arrive. Lets go when the reader scrolls up, shows Jump to latest, and resumes at the end.",
		},
		{ name: "onFollowChange", type: "(following: boolean) => void", description: "Called when following lets go or resumes." },
		{
			name: "initialScroll",
			type: '"error" | "top" | "bottom"',
			default: '"error"',
			description: "Where the log opens when it is not following. error is the first error with the lines before it in view, or the top when there is none.",
		},
		{ name: "searchable", type: "boolean", default: "false", description: "Show a search field in the header." },
		{ name: "query", type: "string", description: "The search text, controlled. Works without searchable, from a FilterBar or a field of your own." },
		{ name: "onQueryChange", type: "(query: string) => void", description: "Called as the search text changes." },
		{
			name: "searchBehavior",
			type: '"filter" | "highlight"',
			default: '"filter"',
			description: "filter leaves only matching lines, with their own numbers. highlight keeps every line and steps through the matches with Enter, Shift+Enter or the header's buttons. Clearing either returns to the line that was in view.",
		},
		{ name: "showCopy", type: "boolean", default: "true", description: "Show copy for the whole log in the header, and for one line under the pointer or keyboard focus." },
		{ name: "actions", type: "ReactNode", description: "Controls for the end of the header, such as a download." },
		{ name: "searchLabel", type: "string", default: '"Search log"', description: "Placeholder and accessible name of the search field." },
		{ name: "warningLabel", type: "string", default: '"Warning"', description: "The word on a warning line." },
		{ name: "errorLabel", type: "string", default: '"Error"', description: "The word on an error line." },
		{ name: "countLabel", type: "(lines: number, errors: number) => string", default: '"214 lines, 2 errors"', description: "The header's summary." },
		{
			name: "matchCountLabel",
			type: "(matches: number, lines: number, current: number) => string",
			default: '"3 of 214 lines", or "1 of 3 matches"',
			description: "The header's summary during a search. current is the match being shown, or 0 in a filtered log.",
		},
		{ name: "previousMatchLabel", type: "string", default: '"Previous match"', description: "Accessible name of the previous match button." },
		{ name: "nextMatchLabel", type: "string", default: '"Next match"', description: "Accessible name of the next match button." },
		{ name: "copyLabel", type: "string", default: '"Copy log" ("Copy matching lines" while filtered)', description: "Accessible name of the header's copy button." },
		{ name: "copyLineLabel", type: "(number: number) => string", default: "(number) => `Copy line ${number}`", description: "Accessible name of a line's copy button." },
		{ name: "copiedLabel", type: "string", default: '"Copied"', description: "Announced once text is copied." },
		{ name: "jumpToLatestLabel", type: "string", default: '"Jump to latest"', description: "The button that resumes following." },
		{ name: "emptyLabel", type: "string", default: '"No output yet."', description: "Shown while there are no lines." },
		{ name: "noMatchesLabel", type: "(query: string) => string", default: '(query) => `No line contains “${query}”.`', description: "Shown when a filter matches nothing." },
		{ name: "className", type: "string", description: "Sizes the whole viewer. It is at most 30rem tall by default; max-h-96 or h-full changes that, and the lines scroll inside." },
	],
	tokensUsed: ["border", "muted", "muted-foreground", "foreground", "destructive", "tone-warning", "ring", "popover", "highlight"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Line",
			why: "Lines can arrive many times a second. Animating each would keep the text moving under someone trying to read it.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Copy and match buttons",
			why: "The controls are quiet icons beside text. Their hover fill says which one a press will reach.",
		},
		{
			slot: "transition",
			recipe: "motion-icon-swap",
			part: "Copy glyph",
			why: "The mark turning into a check is the only visible proof that the text was copied.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "New lines are the activity. Following and every jump move the scroll at once, so nothing here needs a reduced-motion form; put a Spinner or InlineStatus beside the log's heading while it runs.",
		},
	],
	a11y: [
		"The lines sit in a focusable, labelled region with role=\"log\" and aria-live=\"off\": it is announced as a log and scrolls with the arrow and page keys, but a running stream is not read out line by line.",
		"Warnings and errors carry the word as well as the ink, in every layout.",
		"Line copy is one tab stop, not one per line: Tab from the log reaches the button on the first line in view and Up and Down move it.",
		"Following stops as soon as the reader scrolls up and never pulls them back; Jump to latest is an ordinary button after the log in tab order, and focus returns to the log when it is used.",
		"The match count is announced after a search. The line count is not announced while lines arrive.",
		"With more than 500 lines the browser's own find sees only the lines near the viewport. Turn on searchable for a log that can grow that long.",
	],
	examples: [
		{
			label: "A failed build",
			code: `<LogViewer
	label="Build log"
	searchable
	lines={[
		{ time: "0.0s", text: "Cloning github.example/merrow/trip-planner (main, bcc73e6)" },
		{ time: "5.4s", text: "pnpm install --frozen-lockfile" },
		{ time: "11.7s", level: "warning", text: "1 outdated subdependency found: whatwg-encoding@3.1.1" },
		{ time: "47.4s", level: "error", text: "Error: MAP_TILES_KEY is required when NODE_ENV is production" },
		{ time: "47.4s", level: "error", text: "    at src/env.ts:14" },
	]}
/>`,
		},
		{
			label: "Following a running build",
			code: `<LogViewer label="Build log" lines={lines} follow={status === "building"} className="max-h-96" />`,
		},
		{
			label: "Requests",
			code: `<LogViewer
	label="Requests"
	lineNumbers={false}
	searchable
	lines={[
		{ time: "14:32:07", tag: "200", text: "GET /api/routes?from=fell-road&to=quayside" },
		{ time: "14:32:09", tag: "504", level: "error", text: "GET /api/departures/market-cross  upstream timed out after 10s" },
	]}
/>`,
		},
	],
}
