import type { ComponentMeta } from "../../lib/meta"

export const timelineMeta: ComponentMeta = {
	name: "Timeline",
	summary:
		"What happened, in order: an ordered list of events on a connecting rail, each with an avatar, an icon or a dot, a line saying who did what and when, and an optional body.",
	status: "stable",
	keywords: [
		"timeline",
		"activity",
		"activity feed",
		"history",
		"audit log",
		"event log",
		"changelog",
		"deploy history",
		"record history",
	],
	usage: {
		description:
			"Use Timeline for the events behind one thing: the calls and stage changes on a deal, the deploys of a project, the edits to a document. The line carries the event, so a reader can scan who and what down the rail; the body holds the words worth reading, such as a note or a commit message.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Write each line as a sentence that starts with its author: author=\"Mara Kim\" event=\"moved the deal to Proposal\". Put the note itself in the body, not in the line.",
			},
			{
				guidance: "do",
				description:
					"Pick one kind of mark by what a reader scans for: avatars when who matters (a deal several people work on), icons when what matters (a deploy history). An icon for system events among avatars is fine.",
			},
			{
				guidance: "do",
				description:
					"End the line with <RelativeTime format=\"short\">, and list the newest event first unless the order is itself a story read forwards.",
			},
			{
				guidance: "do",
				description:
					"Put an event's menu in `actions`, not inside `event`. The slot keeps every menu in one column at the end edge and quiet until the row is hovered or focused; inside the sentence it lands wherever the words stop, and twenty of them are twenty ellipses.",
			},
			{
				guidance: "dont",
				description:
					"Use it for a flow the reader is moving through, or one with steps still to come (checkout, setup, a delivery on its way).",
				instead: ["Stepper"],
			},
			{
				guidance: "dont",
				description:
					"Use it for records a reader opens, sorts or filters. A long deploy list with a status, a branch and a duration per row is a table.",
				instead: ["DataTable", "Entity"],
			},
			{
				guidance: "dont",
				description:
					"Give every event a tone. Colour marks the outcome worth finding, one failed deploy in twenty; the rest stay neutral.",
			},
		],
		anatomy: [
			{ name: "Timeline", required: true, description: "The ordered list. Name it with aria-label or aria-labelledby." },
			{ name: "TimelineItem", required: true, description: "One event: the mark on the rail, the line, and the optional body." },
		],
	},
	related: {
		components: ["Stepper", "RelativeTime", "Avatar", "Entity", "Message", "OverflowMenu"],
		patterns: ["ListDetailPage"],
	},
	props: [
		{
			name: "children",
			type: "ReactNode",
			description: "TimelineItem elements, in the order they should read.",
		},
		{
			name: "...ol props",
			type: 'ComponentPropsWithRef<"ol">',
			description: "Remaining <ol> attributes pass through. Pass aria-label, or aria-labelledby with the section title's id.",
		},
	],
	subcomponents: [
		{
			name: "TimelineItem",
			type: '{ leading?: ReactNode; icon?: string; tone?: "neutral" | "info" | "success" | "warning" | "destructive"; author?: ReactNode; event?: ReactNode; time?: ReactNode; actions?: ReactNode; children?: ReactNode } + <li> props',
			description:
				"One event. leading is the mark, usually an Avatar at size=\"xs\" (\"2xs\" in a compact panel); icon draws a semantic icon in a quiet disc instead, inked by tone; with neither, a dot. author, event and time make the line; children is the body under it. actions sits at the end edge of the line (an OverflowMenu or icon Buttons at size=\"icon-xs\"), shown on hover and focus and always on touch. The rail runs to the next item and stops at the last.",
		},
	],
	tokensUsed: ["foreground", "muted", "muted-foreground", "border", "border-strong", "success", "tone-info", "tone-warning", "destructive"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Root",
			why: "A history renders with the page it belongs to. Staggering events in delays reading something opened to be scanned; wrap one new event in Reveal when it lands while the reader is watching.",
		},
		{
			slot: "response",
			recipe: "custom",
			part: "TimelineItem actions",
			why: "An event is read, not pressed, so the line itself does not react. Its `actions` fade in on hover and focus, which keeps a long history free of repeated controls.",
		},
		{
			slot: "transition",
			recipe: "none",
			part: "TimelineItem",
			why: "What happened does not change state.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "Work still running is not history yet. Put an InlineStatus or a Spinner in the item's leading slot while it runs.",
		},
	],
	a11y: [
		"Renders an ordered list, so a screen reader announces how many events there are and each one's position. Name it with aria-label or aria-labelledby.",
		"The rail, the dot and the icon disc are aria-hidden: the line states the event in words, so an outcome never depends on the icon's colour. Say \"deploy failed\", not only tone=\"destructive\".",
		"Controls in actions stay in the tab order while hidden, and appear when anything in the item has focus. Name each for its event: label=\"Actions for the call on 12 October\".",
		"An Avatar in leading repeats the author beside it, so give it an empty alt.",
	],
	examples: [
		{
			label: "Activity on a record",
			code: `<TooltipProvider>
	<Timeline aria-label="Activity">
		<TimelineItem
			leading={<Avatar size="xs" fallback="MK" alt="" />}
			author="Mara Kim"
			event="logged a call"
			time={<RelativeTime format="short" date={call.at} />}
		>
			Wants the annual price before Friday.
		</TimelineItem>
		<TimelineItem
			icon="kanban"
			author="Mara Kim"
			event="moved the deal to Proposal"
			time={<RelativeTime format="short" date={move.at} />}
		/>
	</Timeline>
</TooltipProvider>`,
		},
		{
			label: "Actions on an event",
			code: `<Timeline aria-label="Activity">
	<TimelineItem
		leading={<Avatar size="xs" fallback="MK" alt="" />}
		author="Mara Kim"
		event="logged a call"
		time="20h"
		actions={
			<OverflowMenu size="icon-xs" label="Actions for Mara's call">
				<MenuItem>Edit note</MenuItem>
				<MenuItem variant="destructive">Delete</MenuItem>
			</OverflowMenu>
		}
	>
		Wants the annual price before Friday.
	</TimelineItem>
</Timeline>`,
		},
		{
			label: "Deploy history",
			code: `<Timeline aria-label="Deploys">
	<TimelineItem icon="rocket" author="Jonas Reyes" event="deployed to production" time="2h" />
	<TimelineItem icon="warning" tone="destructive" author="Jonas Reyes" event="deployed to production and the build failed" time="3h">
		<Code>Type error in checkout/total.ts</Code>
	</TimelineItem>
	<TimelineItem icon="git-branch" author="Ana Sol" event="opened fix/rounding" time="5h" />
</Timeline>`,
		},
		{
			label: "Dots only",
			code: `<Timeline aria-label="Document history">
	<TimelineItem author="Ana Sol" event="published version 4" time="Oct 12" />
	<TimelineItem author="Ana Sol" event="edited the summary" time="Oct 11" />
	<TimelineItem author="Jonas Reyes" event="created the document" time="Oct 9" />
</Timeline>`,
		},
	],
}
