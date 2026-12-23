import {
	Avatar,
	EmptyState,
	MenuItem,
	OverflowMenu,
	TaskAdd,
	TaskGroup,
	TaskList,
	taskListMeta,
	TaskRecord,
	TaskRow,
	toast,
} from "@sableui/react"
import { useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

type When = "Overdue" | "Today" | "This week" | "Later"
interface Task {
	id: number
	title: string
	when: When
	due?: string
	late?: string
	company?: string
	initials?: string
}

const WHEN: When[] = ["Overdue", "Today", "This week", "Later"]

const start: Task[] = [
	{ id: 1, title: "Ask the fitters about Monday 30 November", when: "Overdue", due: "17 Nov", late: "5 days late", company: "Oru Kitchen", initials: "OK" },
	{ id: 2, title: "Send the revised quote with the second oven", when: "Overdue", due: "20 Nov", late: "2 days late", company: "Marlow & Finch Bakery", initials: "MF" },
	{ id: 3, title: "Try Sofia again after three", when: "Today", due: "17:00", company: "Olive & Thread", initials: "OT" },
	{ id: 4, title: "Take the meter and two samples to the site visit", when: "This week", due: "Thu", company: "Northgate Climbing", initials: "NC" },
	{ id: 5, title: "Hire the tower for the ballroom", when: "Later", due: "1 Dec", company: "Assembly Rooms Trust", initials: "AR" },
]

function WorkQueue() {
	const [tasks, setTasks] = useState(start)
	const [nextId, setNextId] = useState(100)
	const add = (title: string) => {
		setTasks([...tasks, { id: nextId, title, when: "Today" }])
		setNextId(nextId + 1)
	}
	const complete = (task: Task) => {
		setTasks((all) => all.filter((t) => t.id !== task.id))
		toast.success("Done", {
			description: task.title,
			actionProps: { children: "Undo", onClick: () => setTasks((all) => [...all, task].sort((a, b) => a.id - b.id)) },
		})
	}
	const move = (task: Task, when: When, due: string) =>
		setTasks((all) => all.map((t) => (t.id === task.id ? { ...t, when, due, late: undefined } : t)))
	return (
		<TaskList
			label="Your tasks"
			empty={<EmptyState title="Nothing due" description="Follow-ups you add to a company appear here on their day." />}
		>
			<TaskAdd onAdd={add} placeholder="Add a task for today" />
			{WHEN.map((when) => (
				<TaskGroup key={when} title={when} titleAs="h3">
					{tasks
						.filter((task) => task.when === when)
						.map((task) => (
							<TaskRow
								key={task.id}
								title={task.title}
								record={
									task.company ? (
										<TaskRecord leading={<Avatar size="2xs" shape="square" fallback={task.initials} alt="" />} render={<a href="/task-list" />}>
											{task.company}
										</TaskRecord>
									) : undefined
								}
								due={task.due}
								overdue={task.late}
								onComplete={() => complete(task)}
								actions={
									<OverflowMenu size="icon-sm" icon="calendar" label={`Reschedule: ${task.title}`}>
										<MenuItem onClick={() => move(task, "This week", "Tomorrow")}>Tomorrow</MenuItem>
										<MenuItem onClick={() => move(task, "Later", "Next week")}>Next week</MenuItem>
									</OverflowMenu>
								}
							/>
						))}
				</TaskGroup>
			))}
		</TaskList>
	)
}

function Checklist() {
	const [done, setDone] = useState<Record<string, boolean>>({ "Confirm the time with the site": true })
	return (
		<TaskList label="Before the visit" className="max-w-md">
			<TaskGroup title="Before the visit" titleAs="h3" count={null}>
				{["Confirm the time with the site", "Pack the light meter", "Print the floor plan"].map((title) => (
					<TaskRow key={title} title={title} done={done[title] ?? false} onDoneChange={(next) => setDone({ ...done, [title]: next })} />
				))}
			</TaskGroup>
		</TaskList>
	)
}

function PerGroup() {
	const [today, setToday] = useState(["Call the framer back"])
	return (
		<TaskList label="Studio tasks" className="max-w-md">
			<TaskGroup
				title="Today"
				titleAs="h3"
				emptyLabel="Nothing left for today."
				add={<TaskAdd variant="quiet" label="Add a task for today" onAdd={(title) => setToday([...today, title])} />}
			>
				{today.map((title) => (
					<TaskRow key={title} title={title} onComplete={() => setToday((all) => all.filter((t) => t !== title))} />
				))}
			</TaskGroup>
		</TaskList>
	)
}

export function TaskListPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Task List" lede={ledeFor(taskListMeta)} />

			<Section
				title="A work queue"
				description="Tick a task and it closes up, with an undo in the toast. Clear the box before it goes and nothing happens. Hover or focus a row to reschedule it."
			>
				<Example
					className="!block"
					code={`<TaskList label="Your tasks" empty={<EmptyState title="Nothing due" />}>
	<TaskAdd onAdd={add} placeholder="Add a task for today" />
	{groups.map((group) => (
		<TaskGroup key={group.name} title={group.name}>
			{group.tasks.map((task) => (
				<TaskRow
					key={task.id}
					title={task.title}
					record={
						<TaskRecord leading={<Avatar size="2xs" shape="square" fallback={task.initials} alt="" />} render={<Link to={task.href} />}>
							{task.company}
						</TaskRecord>
					}
					due={task.due}
					overdue={task.late}
					onComplete={() => complete(task)}
					actions={
						<OverflowMenu size="icon-sm" icon="calendar" label={\`Reschedule: \${task.title}\`}>
							<MenuItem onClick={() => move(task, tomorrow)}>Tomorrow</MenuItem>
							<MenuItem onClick={() => move(task, nextWeek)}>Next week</MenuItem>
						</OverflowMenu>
					}
				/>
			))}
		</TaskGroup>
	))}
</TaskList>`}
				>
					<WorkQueue />
				</Example>
			</Section>

			<Section
				title="Adding to a group"
				description="A quiet TaskAdd reads as the next row until it is focused. The group stays when it is empty, because there is something to do there."
			>
				<Example
					className="!block"
					code={`<TaskGroup
	title="Today"
	emptyLabel="Nothing left for today."
	add={<TaskAdd variant="quiet" label="Add a task for today" onAdd={addToday} />}
>
	{today.map((task) => (
		<TaskRow key={task.id} title={task.title} onComplete={() => complete(task)} />
	))}
</TaskGroup>`}
				>
					<PerGroup />
				</Example>
			</Section>

			<Section
				title="Keeping what is done"
				description="With done and onDoneChange a ticked row stays where it is, for a checklist whose progress matters."
			>
				<Example
					className="!block"
					code={`<TaskRow title={step.title} done={step.done} onDoneChange={(done) => setDone(step.id, done)} />`}
				>
					<Checklist />
				</Example>
			</Section>

			<MetaFooter meta={taskListMeta} />
		</>
	)
}
