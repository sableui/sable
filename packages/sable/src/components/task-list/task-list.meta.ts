import type { ComponentMeta } from "../../lib/meta"

export const taskListMeta: ComponentMeta = {
	name: "TaskList",
	summary:
		"A page of things someone has to do, grouped by when. Each row has a checkbox, a title, the record it belongs to, a due date that says when it is late, and actions that appear on hover or focus. Ticking a row closes it up and hands it back, and tasks are added in place.",
	status: "stable",
	keywords: [
		"task list",
		"todo",
		"to do list",
		"work queue",
		"checklist",
		"my tasks",
		"reminders",
		"follow ups",
		"overdue",
		"due date",
		"quick add",
		"inline add",
		"agenda",
	],
	usage: {
		description:
			"Use TaskList for the screen a person opens to see what they owe and work through it: follow-ups in a CRM, reviews waiting, chores on a job. Each row says what to do, what it is about and when. If the rows have more facts than that, or are sorted and filtered by them, it is a DataTable; if they move through stages, a Board.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Group by when it is due (Overdue, Today, This week, Later), overdue first, and leave out the groups with nothing in them. The headings are small and muted on purpose: the tasks are what is read.",
			},
			{
				guidance: "do",
				description:
					"Give each row a `record`, linked. \"Try again after three\" means nothing until it says Olive & Thread, and opening the record is usually the first step of doing the task.",
			},
			{
				guidance: "do",
				description:
					"Say how late, not only that it is late: `overdue=\"5 days late\"`. Red marks it for people who see red; the words tell everyone.",
			},
			{
				guidance: "do",
				description:
					"Remove the task in `onComplete` and show a Toast with Undo that puts it back. The row waits a moment before it closes, so a wrong tick can also be cleared in place.",
			},
			{
				guidance: "do",
				description:
					"Put rescheduling in `actions`, one press away: an OverflowMenu with Tomorrow, Next week and Pick a date. Moving a task is as common as finishing it.",
			},
			{
				guidance: "dont",
				description: "Use it inside a small card on a dashboard. Copy TaskListBlock, which is built for that width.",
				instead: ["Card"],
			},
			{
				guidance: "dont",
				description: "Use it for settings that switch on and off, or to choose items for a bulk action. There a tick does not mean finished.",
				instead: ["Checkbox", "DataTable"],
			},
			{
				guidance: "dont",
				description: "Set the group headings larger than the rows. Four large headings over one row each read as four empty pages.",
			},
		],
		anatomy: [
			{ name: "TaskList", required: true, description: "The named list. It holds the groups and what shows when there are none." },
			{ name: "TaskAdd", required: false, description: "A field that adds a task: above the groups, or quiet at the foot of one." },
			{ name: "TaskGroup", required: true, description: "A small heading with a count, and its rows." },
			{ name: "TaskRow", required: true, description: "One task." },
			{ name: "TaskRecord", required: false, description: "The linked record a task belongs to, with a small mark." },
		],
	},
	related: { components: ["Checkbox", "DataTable", "Board", "Entity", "OverflowMenu", "Toast", "EmptyState", "Timeline"] },
	props: [
		{ name: "label", type: "string", description: "Names the list: \"Your tasks\". Required." },
		{
			name: "empty",
			type: "ReactNode",
			description: "What shows when no group has a row, usually an EmptyState. It appears by itself once the last row has left.",
		},
		{ name: "children", type: "ReactNode", description: "TaskGroup elements, with a TaskAdd above them when tasks are added here." },
		{ name: "...div props", type: 'ComponentPropsWithRef<"div">', description: "Remaining <div> attributes pass to the root." },
	],
	subcomponents: [
		{
			name: "TaskGroup",
			type: '{ title?: ReactNode; count?: ReactNode; titleAs?: "h2" | "h3" | "h4"; action?: ReactNode; add?: ReactNode; emptyLabel?: ReactNode; children?: ReactNode } + <section> props',
			description:
				"One group of rows under a small muted heading. count is counted from the rows unless given (null shows none). add takes a quiet TaskAdd under the rows. With no rows it draws nothing, unless it has add or emptyLabel. Leave title out for a list with no groups.",
		},
		{
			name: "TaskRow",
			type: "{ title: ReactNode; record?: ReactNode; due?: ReactNode; overdue?: boolean | string; overdueLabel?: string; trailing?: ReactNode; actions?: ReactNode; done?: boolean; onDoneChange?: (done: boolean) => void; onComplete?: () => void | Promise<unknown> } + <li> props",
			description:
				"One task; title names its checkbox. onComplete is for a list that finished tasks leave: it is called after the row has closed up (with motion off after the same short wait, and also if the row unmounts on the way), and clearing the box first cancels it. If it returns a promise the row stays closed until that settles, and comes back if the task is still there. done with onDoneChange is for a list that keeps finished tasks. trailing takes an xs Avatar on a shared list.",
		},
		{
			name: "TaskRecord",
			type: "{ leading?: ReactNode; render?: useRender.RenderProp } + <span> props",
			description: "The record a task belongs to: a 2xs Avatar with an empty alt or an Icon in leading, its name as children, and its link in render.",
		},
		{
			name: "TaskAdd",
			type: '{ onAdd: (title: string) => void; variant?: "field" | "quiet"; placeholder?: string; label?: string; addLabel?: string; trailing?: ReactNode } + <form> props',
			description:
				"Adds a task in place. Enter adds and keeps focus for the next one; Escape clears. field is for the top of the list; quiet reads as the next row until it is focused. trailing holds a small Select or DatePicker for the due date, shown while there is text.",
		},
	],
	tokensUsed: ["foreground", "muted-foreground", "border", "destructive", "ring"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "TaskRow",
			why: "The list is opened to be read and worked through. Rows that arrived in turn would hold up the first tick.",
		},
		{
			slot: "response",
			recipe: "custom",
			part: "TaskRow actions",
			why: "A row's actions fade in under the pointer or on focus, so thirty rows do not show thirty sets of controls.",
		},
		{
			slot: "transition",
			recipe: "custom",
			part: "TaskRow",
			why: "A finished row holds while the tick lands, then closes its own height and fades, on the slow and base duration tokens, so the rows below travel up instead of jumping. It animates height in script because the row must finish leaving before the task is handed back. With motion off or reduced it waits the same moment, then goes without travelling.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "A tick is taken at its word and shown at once. Show a failed save in a Toast and put the task back.",
		},
	],
	a11y: [
		"Each group is a region named by its heading, and its rows are a list, so a screen reader hears \"Overdue 2\" and then how many items there are.",
		"Each checkbox is named by its task. Tab reaches the checkbox, the actions and the record's link in every row; Up, Down, Home and End move between checkboxes.",
		"When a row that has focus leaves, focus moves to the next checkbox, or the one above, or the list itself.",
		"A late task says so in words as well as in the destructive ink.",
		"Actions stay in the tab order while hidden and always show on touch. Name each menu for its task: label=\"Reschedule: Try Sofia again\".",
	],
	examples: [
		{
			label: "A work queue",
			code: `<TaskList label="Your tasks" empty={<EmptyState title="Nothing due" description="Follow-ups you add to a company appear here on their day." />}>
	<TaskAdd onAdd={add} />
	<TaskGroup title="Overdue">
		<TaskRow
			title="Ask the fitters about Monday 30 November"
			record={<TaskRecord leading={<Avatar size="2xs" fallback="OK" alt="" />} render={<a href="/companies/oru" />}>Oru Kitchen</TaskRecord>}
			overdue="5 days late"
			due="17 Nov"
			onComplete={() => complete(task)}
			actions={
				<OverflowMenu size="icon-sm" label="Reschedule: Ask the fitters">
					<MenuItem>Tomorrow</MenuItem>
					<MenuItem>Next week</MenuItem>
				</OverflowMenu>
			}
		/>
	</TaskGroup>
	<TaskGroup title="Today" add={<TaskAdd variant="quiet" label="Add a task for today" onAdd={addToday} />}>
		<TaskRow title="Try Sofia again after three" record={<TaskRecord render={<a href="/companies/olive" />}>Olive & Thread</TaskRecord>} due="17:00" onComplete={() => complete(next)} />
	</TaskGroup>
</TaskList>`,
		},
		{
			label: "Complete, with an undo",
			code: `function complete(task) {
	setTasks((all) => all.filter((t) => t.id !== task.id))
	toast.success("Done", {
		description: task.title,
		actionProps: { children: "Undo", onClick: () => setTasks((all) => [...all, task]) },
	})
}`,
		},
		{
			label: "A checklist that keeps what is done",
			code: `<TaskList label="Before the visit">
	<TaskGroup>
		{steps.map((step) => (
			<TaskRow key={step.id} title={step.title} done={step.done} onDoneChange={(done) => setDone(step.id, done)} />
		))}
	</TaskGroup>
</TaskList>`,
		},
	],
}
