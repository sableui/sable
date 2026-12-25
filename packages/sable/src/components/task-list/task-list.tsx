"use client"

import { useRender } from "@base-ui/react/use-render"
import {
	Children,
	type ComponentPropsWithRef,
	type FormEvent,
	type KeyboardEvent,
	type ReactNode,
	useId,
	useMemo,
	useRef,
	useState,
} from "react"
import { Icon } from "../../icon"
import { BLEED_LAST_END } from "../../lib/bleed"
import { cn } from "../../lib/cn"
import { hitTargetTouch } from "../../lib/hit-target"
import { isPromise } from "../../lib/is-promise"
import { mergeRefs } from "../../lib/refs"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"
import { useMotion } from "../../motion/MotionProvider"
import { durationToken, EXIT_EASING } from "../../motion/Presence"
import { Button } from "../button"
import { Checkbox } from "../checkbox"
import { Input } from "../input"
import { InputGroup } from "../input-group"

export interface TaskListProps extends Omit<ComponentPropsWithRef<"div">, "aria-label"> {
	/** Names the list: "Your tasks". */
	label: string
	/** What shows when no group has a row: usually an EmptyState. It appears by itself once the last row has left. */
	empty?: ReactNode
	/** TaskGroup elements, with a TaskAdd above them when tasks are added here. */
	children?: ReactNode
}

const checksIn = (root: Element) =>
	[...root.querySelectorAll<HTMLElement>("[data-slot=task-row]:not([data-leaving]) [data-task-check]")]

/**
 * TaskList: a page of things someone has to do, grouped by when.
 *
 *   <TaskList label="Your tasks" empty={<EmptyState title="Nothing due" />}>
 *     <TaskAdd onAdd={add} />
 *     <TaskGroup title="Overdue">
 *       <TaskRow
 *         title="Ask the fitters about Monday"
 *         record={<TaskRecord leading={<Avatar size="2xs" fallback="OK" alt="" />} render={<Link to="/companies/oru" />}>Oru Kitchen</TaskRecord>}
 *         due="17 Nov"
 *         overdue="5 days late"
 *         onComplete={() => complete(task)}
 *         actions={<OverflowMenu size="icon-sm" label="Reschedule">…</OverflowMenu>}
 *       />
 *     </TaskGroup>
 *   </TaskList>
 *
 * It takes the width it is given and measures itself: in a narrow column each
 * row's record and date move under its title. Tab reaches every control; Up and
 * Down move between the checkboxes.
 */
export function TaskList({ label, empty, className, children, onKeyDown, ...props }: TaskListProps) {
	const move = (event: KeyboardEvent<HTMLDivElement>) => {
		onKeyDown?.(event)
		if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
		if (!(event.target as Element).matches("[data-task-check]")) return
		const checks = checksIn(event.currentTarget)
		const at = checks.indexOf(event.target as HTMLElement)
		const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: checks.length - 1 }[event.key]
		if (to === undefined) return
		event.preventDefault()
		checks[to]?.focus()
	}
	return (
		<div
			role="group"
			aria-label={label}
			// Where focus goes when the last row leaves.
			tabIndex={-1}
			data-slot="task-list"
			className={cn("@container/tasks flex w-full min-w-0 flex-col gap-6 outline-none", className)}
			onKeyDown={move}
			{...props}
		>
			{children}
			{empty != null ? (
				<div data-slot="task-list-empty" className="[[data-slot=task-list]:has([data-slot=task-row])_&]:hidden">
					{empty}
				</div>
			) : null}
		</div>
	)
}
TaskList.displayName = "TaskList"

export interface TaskGroupProps extends Omit<ComponentPropsWithRef<"section">, "title"> {
	/** The group's name, small and muted: "Overdue", "Today". Leave it out for a list with no groups. */
	title?: ReactNode
	/** How many tasks it holds. Counted from its rows; pass the full number when they are paged, `null` to show none. */
	count?: ReactNode
	/** The heading element, by the page's outline. @default "h2" */
	titleAs?: "h2" | "h3" | "h4"
	/** A control at the end of the group's heading row. */
	action?: ReactNode
	/** Under the rows: a `<TaskAdd variant="quiet">` that adds to this group. */
	add?: ReactNode
	/** Words for a group with no rows. Without it (and without `add`) an empty group is not drawn. */
	emptyLabel?: ReactNode
	/** TaskRow elements, in order. */
	children?: ReactNode
}

/** One group of rows under a quiet heading. It draws nothing when it has nothing to show. */
export function TaskGroup({
	title,
	count,
	titleAs: Heading = "h2",
	action,
	add,
	emptyLabel,
	className,
	children,
	...props
}: TaskGroupProps) {
	const titleId = useId()
	const rows = Children.toArray(children).length
	if (rows === 0 && add == null && emptyLabel == null) return null
	const total = count === undefined ? rows : count
	return (
		<section
			aria-labelledby={title != null ? titleId : undefined}
			data-slot="task-group"
			className={cn("flex min-w-0 flex-col gap-1", className)}
			{...props}
		>
			{title != null || action != null ? (
				<div className="flex min-h-(--control-xs) items-center gap-3">
					{title != null ? (
						<Heading id={titleId} className="min-w-0 text-label-md text-muted-foreground">
							{title}
							{/* The space is for the heading's name: "Overdue 2", not "Overdue2". */}
							{total != null ? " " : null}
							{total != null ? <span className="ms-1 text-body-sm tabular-nums">{total}</span> : null}
						</Heading>
					) : null}
					{action != null ? <div className={cn("ms-auto flex shrink-0 items-center", BLEED_LAST_END)}>{action}</div> : null}
				</div>
			) : null}
			{rows > 0 ? (
				// A list role by hand: Safari drops it from a list with no markers.
				<ul role="list" className="flex min-w-0 flex-col divide-y divide-border">
					{children}
				</ul>
			) : emptyLabel != null ? (
				<p className="py-2 text-body-sm text-muted-foreground">{emptyLabel}</p>
			) : null}
			{add}
		</section>
	)
}
TaskGroup.displayName = "TaskGroup"

export interface TaskRowProps extends Omit<ComponentPropsWithRef<"li">, "title"> {
	/** What to do, in the words the person used. It names the checkbox. May hold a link to the task. */
	title: ReactNode
	/** What the task belongs to: a TaskRecord. */
	record?: ReactNode
	/** When it is due: "17 Nov", "Thu", "17:00". */
	due?: ReactNode
	/** Marks a missed date in the destructive ink and in words: `true` says `overdueLabel`, a string says how late. */
	overdue?: boolean | string
	/** @default "Overdue" */
	overdueLabel?: string
	/** After the date: an xs Avatar for whose task it is, on a shared list. */
	trailing?: ReactNode
	/** Reschedule, reassign, delete: icon-sm Buttons or an OverflowMenu. Shown on hover and focus, and always on touch. */
	actions?: ReactNode
	/** Drawn ticked, for a list that keeps its finished tasks. @default false */
	done?: boolean
	/** The box was ticked or cleared. The row stays where it is. */
	onDoneChange?: (done: boolean) => void
	/**
	 * Ticking takes the task off this list. Called once the row has closed up:
	 * remove it, and offer an undo in a Toast that puts it back. Clearing the box
	 * before then cancels it. Return a promise and the row stays closed until it
	 * settles; a task still in the list afterwards comes back.
	 */
	onComplete?: () => void | Promise<unknown>
}

/** How long a ticked row stays before it leaves, in ms, when the motion tokens do not say. */
const HOLD = 300

/** One task. Goes in a TaskGroup. */
export function TaskRow({
	title,
	record,
	due,
	overdue = false,
	overdueLabel = "Overdue",
	trailing,
	actions,
	done = false,
	onDoneChange,
	onComplete,
	className,
	ref,
	...props
}: TaskRowProps) {
	const titleId = useId()
	const rowRef = useRef<HTMLLIElement>(null)
	const setRow = useMemo(() => mergeRefs(ref, rowRef), [ref])
	const { enabled } = useMotion()
	const [leaving, setLeaving] = useState(false)
	const latest = useRef({ onComplete, enabled })
	const canceled = useRef(false)
	useIsomorphicLayoutEffect(() => {
		latest.current = { onComplete, enabled }
	})

	useIsomorphicLayoutEffect(() => {
		const row = rowRef.current
		if (!leaving || !row) return
		let finished = false
		const finish = (mounted: boolean) => {
			if (finished) return
			finished = true
			if (mounted) passFocus(row)
			const result = latest.current.onComplete?.()
			if (!mounted) return
			const settle = () => setLeaving(false)
			if (isPromise(result)) {
				result.then(settle, (error: unknown) => {
					settle()
					throw error
				})
			} else settle()
		}
		let animation: Animation | undefined
		let wait: ReturnType<typeof setTimeout> | undefined
		if (typeof row.animate !== "function") finish(true)
		// Without motion the row does not travel, but it still waits: a row that is
		// gone at the press shows no tick and leaves no moment to take one back.
		else if (!latest.current.enabled) wait = setTimeout(() => finish(true), HOLD)
		else {
			// Long enough to see the tick land, and to take it back; then the row closes up.
			const hold = durationToken(row, "--motion-duration-slow") || HOLD
			const close = durationToken(row, "--motion-duration-base") ?? 200
			const height = `${row.offsetHeight}px`
			animation = row.animate(
				[
					{ height, opacity: 1 },
					{ height: "0px", opacity: 0 },
				],
				{ delay: hold, duration: close, easing: EXIT_EASING, fill: "forwards" },
			)
			animation.onfinish = () => finish(true)
		}
		// Animations stop in a hidden tab; the person's tick must not wait there.
		const hidden = () => {
			if (document.visibilityState === "hidden") finish(true)
		}
		document.addEventListener("visibilitychange", hidden)
		return () => {
			document.removeEventListener("visibilitychange", hidden)
			clearTimeout(wait)
			if (animation) animation.onfinish = null
			animation?.cancel()
			// Unmounted on the way out (a route change): the task was still done.
			if (!canceled.current) finish(false)
			canceled.current = false
		}
	}, [leaving])

	const tick = (next: boolean) => {
		if (leaving && !next) {
			canceled.current = true
			setLeaving(false)
			return
		}
		if (onComplete && next) return setLeaving(true)
		onDoneChange?.(next)
	}

	const ticked = done || leaving
	const late = overdue === true ? overdueLabel : overdue || null
	const dated = due != null || late != null
	const meta = record != null || dated || trailing != null
	return (
		<li
			ref={setRow}
			data-slot="task-row"
			data-reveal-scope=""
			data-leaving={leaving ? "" : undefined}
			className={cn("min-w-0 data-leaving:overflow-y-clip", className)}
			{...props}
		>
			<div className="grid min-h-(--control-cta) grid-cols-[auto_minmax(0,1fr)_auto] content-center gap-x-3 gap-y-1 py-2 @2xl/tasks:flex @2xl/tasks:items-center @2xl/tasks:gap-x-4">
				{/* One line tall in the title's type, so the box centres on the first line. */}
				<span className="flex h-[1lh] items-center text-title-sm">
					<Checkbox
						data-task-check=""
						aria-labelledby={titleId}
						checked={ticked}
						// `done` with nothing to report to is a record, not a control.
						readOnly={!onComplete && !onDoneChange}
						onCheckedChange={tick}
						className={hitTargetTouch}
					/>
				</span>
				<span
					id={titleId}
					className={cn(
						"min-w-0 flex-1 text-title-sm wrap-anywhere motion-interactive",
						ticked ? "text-muted-foreground line-through" : "text-foreground",
					)}
				>
					{title}
				</span>
				{actions != null ? (
					<div className={cn("reveal-on-hover row-span-2 -my-1 flex shrink-0 items-center self-center", BLEED_LAST_END, "@2xl/tasks:*:last:data-[bleed=auto]:me-0")}>
						{actions}
					</div>
				) : null}
				{/* In a wide list the columns are held open where another row fills them, so
				    records, dates and the row menus each line up down the page. */}
				<div
					data-task-meta={meta ? "" : undefined}
					className={cn(
						"col-start-2 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-muted-foreground @2xl/tasks:shrink-0 @2xl/tasks:flex-nowrap @2xl/tasks:gap-x-4",
						meta ? "flex" : "hidden @2xl/tasks:[[data-slot=task-list]:has([data-task-meta])_&]:flex",
					)}
				>
					{record != null ? (
						<div data-task-record="" className="flex min-w-0 @2xl/tasks:w-48">
							{record}
						</div>
					) : (
						<div aria-hidden="true" className="hidden w-48 @2xl/tasks:[[data-slot=task-list]:has([data-task-record])_&]:block" />
					)}
					<div
						data-task-due={dated ? "" : undefined}
						className={cn(
							"whitespace-nowrap tabular-nums @2xl/tasks:min-w-36 @2xl/tasks:text-end",
							!dated && "hidden @2xl/tasks:[[data-slot=task-list]:has([data-task-due])_&]:block",
							late != null && !ticked && "text-destructive",
						)}
					>
						{late}
						{late != null && due != null ? ", " : null}
						{due}
					</div>
					{trailing != null ? (
						<div data-task-trailing="" className="flex shrink-0 items-center">
							{trailing}
						</div>
					) : (
						<div aria-hidden="true" className="hidden w-6 shrink-0 @2xl/tasks:[[data-slot=task-list]:has([data-task-trailing])_&]:block" />
					)}
				</div>
			</div>
		</li>
	)
}
TaskRow.displayName = "TaskRow"

/** Before a row that holds focus goes, focus moves to the next one, else the one above, else the list. */
function passFocus(row: HTMLElement) {
	if (!row.contains(document.activeElement)) return
	const list = row.closest<HTMLElement>("[data-slot=task-list]")
	if (!list) return
	const checks = checksIn(list)
	const after = checks.find((check) => row.compareDocumentPosition(check) & Node.DOCUMENT_POSITION_FOLLOWING)
	;(after ?? checks.at(-1) ?? list).focus()
}

export interface TaskRecordProps extends ComponentPropsWithRef<"span"> {
	/** The record's small mark: a 2xs Avatar with an empty alt, or an Icon. */
	leading?: ReactNode
	/** The link to it: `render={<Link to="/companies/oru" />}`. Without one it is plain text. */
	render?: useRender.RenderProp
}

/** The record a task belongs to, in a TaskRow's `record` slot. */
export function TaskRecord({ leading, render, className, children, ...props }: TaskRecordProps) {
	return useRender({
		render,
		defaultTagName: "span",
		props: {
			...props,
			className: cn(
				"flex max-w-full min-w-0 items-center gap-2 rounded-xs text-body-sm text-muted-foreground",
				render != null &&
					"motion-interactive underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				className,
			),
			children: (
				<>
					{leading != null ? <span className="flex shrink-0 items-center">{leading}</span> : null}
					<span className="truncate">{children}</span>
				</>
			),
		},
	})
}
TaskRecord.displayName = "TaskRecord"

export interface TaskAddProps extends Omit<ComponentPropsWithRef<"form">, "onSubmit" | "children"> {
	/** The words that were typed, trimmed. The field empties and keeps focus, so the next one can follow. */
	onAdd: (title: string) => void
	/**
	 * `field` is a text field, for the top of the list. `quiet` is a line that
	 * reads as the next row until it is focused, for the foot of a group.
	 * @default "field"
	 */
	variant?: "field" | "quiet"
	/** @default "Add a task" */
	placeholder?: string
	/** The field's accessible name, when the placeholder is not enough: "Add a task for today". @default the placeholder */
	label?: string
	/** The submit button, shown once there is something to add. @default "Add" */
	addLabel?: string
	/** Beside the button while there is text: a small Select or DatePicker for when it is due. */
	trailing?: ReactNode
}

/** Adds a task in place. Enter adds, Escape clears. */
export function TaskAdd({
	onAdd,
	variant = "field",
	placeholder = "Add a task",
	label = placeholder,
	addLabel = "Add",
	trailing,
	className,
	...props
}: TaskAddProps) {
	const [text, setText] = useState("")
	const inputRef = useRef<HTMLInputElement>(null)
	const add = (event: FormEvent) => {
		event.preventDefault()
		const title = text.trim()
		if (!title) return
		onAdd(title)
		setText("")
		inputRef.current?.focus()
	}
	return (
		<form data-slot="task-add" className={cn("min-w-0", className)} onSubmit={add} {...props}>
			<InputGroup
				// Out by the field's own padding and border, so the plus stands in the
				// checkbox column and the words under the titles.
				className={
					variant === "quiet"
						? "-mx-[calc(var(--field-px)+1px)] w-[calc(100%+var(--field-px)*2+2px)] not-focus-within:border-transparent not-focus-within:bg-transparent"
						: undefined
				}
				leading={
					<span className={cn("me-1.5 flex w-4.5 justify-center", variant === "quiet" && "@2xl/tasks:me-2.5")}>
						<Icon name="plus" />
					</span>
				}
				trailing={
					text.trim() ? (
						<>
							{trailing}
							<Button type="submit" variant="ghost" size="sm">
								{addLabel}
							</Button>
						</>
					) : null
				}
			>
				<Input
					ref={inputRef}
					aria-label={label}
					placeholder={placeholder}
					autoComplete="off"
					enterKeyHint="done"
					value={text}
					onChange={(event) => setText(event.target.value)}
					onKeyDown={(event) => {
						if (event.key !== "Escape" || !text) return
						event.stopPropagation()
						setText("")
					}}
				/>
			</InputGroup>
		</form>
	)
}
TaskAdd.displayName = "TaskAdd"
