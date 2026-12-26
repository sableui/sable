"use client";

import { type ComponentPropsWithRef, type MouseEvent, type ReactNode, useId, useMemo, useState } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { Button } from "../button/button"
import { Checkbox } from "../checkbox"
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from "../menu"
import {
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableGroupHeader,
	TableHead,
	TableHeader,
	TableRow,
} from "../table"

type Align = "start" | "center" | "end"
const ALIGN: Record<Align, string> = {
	start: "text-start",
	center: "text-center",
	// End-aligned columns are the numeric ones: tabular figures keep the
	// digits on one grid down the column.
	end: "text-end tabular-nums",
}

/**
 * Where a column goes when a row is stacked: the title line (`primary`), its end
 * edge (`trailing`, a value; `action`, the row's menu), the line under the title
 * (`secondary`), the line under that (`meta`), or nowhere (`hidden`).
 */
export type DataTableStackRole = "primary" | "secondary" | "trailing" | "meta" | "action" | "hidden"

/** The table width a stacked layout starts below: 28rem, 32rem or 42rem. */
export type DataTableStackWidth = "md" | "lg" | "2xl"

export interface DataTableColumn<Row> {
	/** Stable column id. */
	key: string
	/** Header content. */
	header: ReactNode
	/** Cell renderer; defaults to `row[key]` when omitted. */
	cell?: (row: Row) => ReactNode
	/** Value used to sort; defaults to `row[key]`. Return a string / number / Date. */
	sortValue?: (row: Row) => string | number | Date | null | undefined
	/** Enable click-to-sort on this column. */
	sortable?: boolean
	/** Text alignment for the header + cells. @default "start" */
	align?: Align
	/** Extra classes for this column's header + cells. */
	className?: string
	/**
	 * What a table cell shows when its value is empty: usually "–". A value is
	 * empty when `cell` returns null, undefined, false or "", so return one of
	 * those and not a dash of your own. In a stacked row an empty value takes no
	 * line at all, with or without this. @default nothing, a blank cell
	 */
	empty?: ReactNode
	/**
	 * A mark before the cell's content: an avatar, a logo, a thumbnail. It starts
	 * on the header's text edge, in a slot `--table-leading-w` wide (32px, a `sm`
	 * Avatar; set `[--table-leading-w:--spacing(6)]` on the table for `xs`), so
	 * the names after it share an edge, and in a stacked row the lines under the
	 * title share it too.
	 * In a stacked row only the primary column's is shown.
	 */
	leading?: (row: Row) => ReactNode
	/**
	 * This column's place in a stacked row (with `stack`). Unset, it is inferred:
	 * the first column is `primary`, the last end-aligned one `trailing`, a last
	 * end-aligned column whose header is not text the row's `action`, the next
	 * column `secondary` and the rest `meta`.
	 */
	stackAs?: DataTableStackRole
	/**
	 * With the table's `stackLabels`, `false` leaves this column's name off its
	 * value: a sentence, or a value that says what it is. The value keeps its own
	 * line. @default true
	 */
	stackLabel?: boolean
}

export type DataTableRowKey = string | number

/** How one group of rows is labelled and ordered. */
export interface DataTableGroup {
	/** The value `groupBy` returns for the rows in this group. */
	key: string
	/** The group's name in its header row. @default the key */
	label?: ReactNode
	/** A leading glyph for the header row — a status mark, an icon. */
	icon?: ReactNode
	/** Trailing controls in the header row, e.g. an icon Button that adds a row to this group. */
	action?: ReactNode
	/** Whether the group starts open when `expandedGroups` is not passed. @default true */
	defaultExpanded?: boolean
}

/** A column and a direction. `null` means unsorted (the order of `data`). */
export type DataTableSort = { key: string; direction: "asc" | "desc" }

export interface DataTableProps<Row> extends Omit<ComponentPropsWithRef<"table">, "children"> {
	/** Column definitions, left to right. */
	columns: DataTableColumn<Row>[]
	/** The rows. */
	data: Row[]
	/**
	 * Stable key per row, for React and for selection. `index` is always the
	 * row's place in `data`, never its sorted or grouped position.
	 * @default the row's index in `data`
	 */
	rowKey?: (row: Row, index: number) => string | number
	/**
	 * Row click handler — makes rows pointer-interactive. A click on a control
	 * in the row (a button, a link, a field, a menu it opened) is that control's
	 * and never fires this, so a row menu needs no stopPropagation.
	 */
	onRowClick?: (row: Row) => void
	/** Mark a row visually selected (`data-selected`), e.g. the one open in a detail pane. */
	isRowSelected?: (row: Row) => boolean
	/**
	 * The checked rows, by `rowKey`, for bulk actions. With `onSelectedKeysChange`
	 * it adds a checkbox column and a select-all box in the header. Controlled:
	 * when the rows shown change (a filter, another view), set the keys you want
	 * kept — usually none.
	 */
	selectedKeys?: ReadonlySet<DataTableRowKey>
	/** Called with the new set of checked keys. Its presence turns selection on. */
	onSelectedKeysChange?: (keys: Set<DataTableRowKey>) => void
	/** A row checkbox's accessible name. Name the row: `(t) => \`Select ${t.subject}\``. @default "Select row" */
	rowSelectionLabel?: (row: Row) => string
	/** The select-all checkbox's accessible name. @default (count) => `Select all ${count} shown` */
	selectAllLabel?: (count: number) => string
	/** Initial sort, uncontrolled. */
	defaultSort?: DataTableSort
	/**
	 * The sort, controlled. Pass `null` for unsorted. A header click calls
	 * `onSortChange` with the next step of asc → desc → none.
	 */
	sort?: DataTableSort | null
	/** Called with the next sort when a `sortable` header is clicked. */
	onSortChange?: (sort: DataTableSort | null) => void
	/**
	 * Skip the local sort: `data` already arrives in `sort` order, from a server
	 * that sorts and pages. The headers still show and report the sort. Without
	 * this, a sortable header on server-paged rows reorders only the page shown.
	 */
	manualSorting?: boolean
	/**
	 * The locale strings are compared in (a BCP 47 tag). Comparison is
	 * case-insensitive, ignores accents, and orders digits by value ("file2"
	 * before "file10"). @default the reader's locale
	 */
	locale?: string
	/** Rendered (spanning all columns) when `data` is empty. @default "No results." */
	empty?: ReactNode
	/** Bottom caption. */
	caption?: ReactNode
	/**
	 * Group the rows under header rows, by the key this returns (a status, an
	 * owner, a day). One header for the whole table, so every group shares the
	 * columns; sorting applies within each group.
	 */
	groupBy?: (row: Row) => string
	/**
	 * Order and presentation of the groups, by key. Groups `groupBy` returns
	 * that are not listed follow, in the order their first row appears in `data`.
	 * A listed group with no rows is not shown.
	 */
	groups?: DataTableGroup[]
	/** Whether a group's header row opens and closes it. @default true */
	collapsible?: boolean
	/** The open groups, by key (controlled). Without it each group starts at its `defaultExpanded`. */
	expandedGroups?: ReadonlySet<string>
	/** Called with the new set of open group keys when a group is opened or closed. */
	onExpandedGroupsChange?: (keys: Set<string>) => void
	/** A group's name from its key, for groups not listed in `groups` (a day, formatted). @default the key */
	groupLabel?: (key: string, rows: Row[]) => ReactNode
	/** A figure on the end edge of a group's header row, over the numbers it sums: a day's total. */
	groupSummary?: (key: string, rows: Row[]) => ReactNode
	/**
	 * The `key` of the column `groupSummary` belongs to. The figure then sits in
	 * that column with its alignment, whatever follows it (a row menu, an owner).
	 * Without it, or for the first column, the figure ends at the row's edge. In a
	 * stacked row there are no columns, and it ends at the row's edge.
	 */
	groupSummaryColumn?: string
	/** Show how many rows a group holds beside its name. @default true */
	groupCount?: boolean
	/**
	 * The phone layout. When the table is narrower than this, each row becomes a
	 * list item (see the columns' `stackAs`), group headers stick, and a Sort
	 * control and the select-all box stand above the list in place of the header.
	 * It is the table's own width, not the screen's, so a table in a narrow pane
	 * stacks too. `true` is `"md"`. @default false
	 */
	stack?: boolean | DataTableStackWidth
	/**
	 * Print each column's name above its value in a stacked row, and give every
	 * `secondary` and `meta` value a line of its own. For a table that is read
	 * in full on a phone (a reference, a specification), where a value alone does
	 * not say what it is. Leave it off for a list people scan. The title, the
	 * trailing value and the row's menu never take a label. @default false
	 */
	stackLabels?: boolean
	/** The stacked layout's Sort control while nothing is sorted, and the name of its list of columns. @default "Sort by" */
	sortByLabel?: string
	/** Before the sorted column's name on that control: "Sorted by Started". @default "Sorted by" */
	sortedByLabel?: string
	/** The control's unsorted choice. @default "Default order" */
	unsortedLabel?: string
	/** The choice that sorts ascending. @default "Sort ascending" */
	sortAscendingLabel?: string
	/** The choice that sorts descending. @default "Sort descending" */
	sortDescendingLabel?: string
	/** The name of the list with those two choices. @default "Sort direction" */
	sortDirectionLabel?: string
	/** The current direction, said after the column: "Sorted by Started, ascending". @default "ascending" */
	ascendingLabel?: string
	/** The same for a descending sort. @default "descending" */
	descendingLabel?: string
	/**
	 * How the cells of a row line up. `baseline` puts every cell's first line on
	 * one baseline: use it when some cells hold two lines (a name over a detail)
	 * beside cells of one. @default "middle"
	 */
	rowAlign?: "middle" | "baseline"
	/**
	 * For a table that stands on the page, not in a card: the outer columns' text
	 * and the row rules sit on the container's edge, in line with the heading
	 * above, and only the hover and selected fills (and a group's band) run past
	 * it. Never wrap a table in a negative margin for this; that moves the rules
	 * too. In a card, use `<CardContent flush>` instead. @default false
	 */
	bleed?: boolean
}

/** Each stacked width's container; `table-stacked:` in styles.css reads these names. */
const STACK_CONTAINER: Record<DataTableStackWidth, string> = {
	md: "@container/table-md",
	lg: "@container/table-lg",
	"2xl": "@container/table-2xl",
}

/**
 * A stacked row: one flex container with up to three lines. The cells stay the
 * row's direct children (a tr takes nothing else), so the lines are broken by
 * its two pseudo-elements, each a full-width item of no height. The select box
 * and the mark stand in the start padding, centred on the row, which keeps every
 * line of text on one edge.
 */
const STACK_ROW = [
	"table-stacked:relative table-stacked:flex table-stacked:flex-wrap table-stacked:content-center table-stacked:items-baseline table-stacked:gap-x-3 table-stacked:py-3",
	"table-stacked:pe-[var(--table-edge-px,--spacing(3))] table-stacked:ps-[calc(var(--table-edge-px,--spacing(3))+var(--stack-select,0px)+var(--stack-leading,0px))]",
	// The fill is the row's here: the cells no longer tile it.
	// design-lint-disable-next-line surface-hover -- the same selected fill TableRow paints on its cells, moved to the row
	"table-stacked:data-[selected]:bg-muted table-stacked:data-[selected]:*:bg-transparent table-stacked:data-[selected]:*:shadow-none",
].join(" ")
const STACK_BREAK_1 =
	"table-stacked:before:order-4 table-stacked:before:h-0 table-stacked:before:w-full table-stacked:before:shrink-0 table-stacked:before:content-['']"
const STACK_BREAK_2 =
	"table-stacked:after:order-6 table-stacked:after:h-0 table-stacked:after:w-full table-stacked:after:shrink-0 table-stacked:after:content-['']"

/* A bleeding table's rule in a stacked row, where the row is a plain box and
   can draw it whole: a 1px line inset to the text. */
const STACK_RULE =
	"table-stacked:not-last:bg-[linear-gradient(var(--border),var(--border))] table-stacked:not-last:bg-[length:calc(100%-2*var(--table-edge-px,--spacing(3)))_1px] table-stacked:not-last:bg-bottom table-stacked:not-last:bg-no-repeat"

const STACK_CELL =
	"table-stacked:static table-stacked:after:hidden table-stacked:block table-stacked:h-auto table-stacked:w-auto table-stacked:min-w-0 table-stacked:p-0! table-stacked:text-start table-stacked:wrap-anywhere"

/* Two sizes: the title line at the reading size, everything under it at the
   table's own tier in muted ink. */
const STACK_ROLE: Record<DataTableStackRole, string> = {
	primary: "table-stacked:order-1 table-stacked:flex-1 table-stacked:text-body-md table-stacked:text-foreground",
	trailing: "table-stacked:order-2 table-stacked:max-w-3/5 table-stacked:text-end table-stacked:text-body-md table-stacked:tabular-nums",
	// One line tall whatever it holds, so a menu button does not push the title
	// and the detail apart.
	action: "table-stacked:order-3 table-stacked:flex table-stacked:h-6 table-stacked:items-center table-stacked:self-start",
	secondary: "table-stacked:order-5 table-stacked:text-muted-foreground",
	meta: "table-stacked:order-7 table-stacked:text-muted-foreground",
	hidden: "table-stacked:hidden",
}

/* With `stackLabels`, a value under the title has the row's whole width, one step
   from the line before it, and the reading ink: its muted label ranks it. */
const STACK_OWN_LINE = "table-stacked:mt-2 table-stacked:basis-full table-stacked:text-foreground"

/** The Sort control's value for no sort; a column key cannot be empty. */
const UNSORTED = ""

/** What React renders as nothing, so the cell holds no value. Zero is a value. */
const isEmpty = (node: ReactNode) => node == null || typeof node === "boolean" || node === ""

const isText = (node: ReactNode) => typeof node === "string" && node.trim() !== ""

/** Every column's place in a stacked row: `stackAs`, or what its position and alignment suggest. */
function stackRoles<Row>(columns: DataTableColumn<Row>[]): Map<string, DataTableStackRole> {
	const roles = new Map<string, DataTableStackRole>()
	for (const col of columns) if (col.stackAs) roles.set(col.key, col.stackAs)
	const taken = (role: DataTableStackRole) => [...roles.values()].includes(role)
	const open = () => columns.filter((col) => !roles.has(col.key))
	const assign = (col: DataTableColumn<Row> | undefined, role: DataTableStackRole) => {
		if (col) roles.set(col.key, role)
	}
	if (!taken("primary")) assign(open()[0], "primary")
	const last = columns.at(-1)
	if (last && !roles.has(last.key) && last.align === "end" && !last.sortable && !isText(last.header)) {
		assign(last, "action")
	}
	if (!taken("trailing")) assign(open().filter((col) => col.align === "end").at(-1), "trailing")
	if (!taken("secondary")) assign(open()[0], "secondary")
	for (const col of open()) assign(col, "meta")
	return roles
}

/** Order two sort values: nulls last, strings by the collator, the rest by value. */
function compareValues(a: unknown, b: unknown, collator: Intl.Collator): number {
	if (a == null && b == null) return 0
	if (a == null) return 1
	if (b == null) return -1
	if (typeof a === "string" && typeof b === "string") return collator.compare(a, b)
	const va = a instanceof Date ? a.getTime() : (a as number)
	const vb = b instanceof Date ? b.getTime() : (b as number)
	return va < vb ? -1 : va > vb ? 1 : 0
}

/** What answers its own click, so the row it sits in must not. */
const INTERACTIVE =
	'a[href],button,input,select,textarea,label,summary,[contenteditable="true"],[role="button"],[role="link"],[role="checkbox"],[role="switch"],[role="radio"],[role="combobox"],[role="option"],[role="tab"],[role^="menuitem"]'

/**
 * Whether a click that reached the row was meant for something in it: a control
 * in a cell, or a menu the cell opened. React bubbles a portaled popup's clicks
 * through the component tree, so a menu item outside the row's DOM still
 * arrives here; anything the row does not contain is not a click on the row.
 */
function isOwnClick(event: MouseEvent<HTMLElement>): boolean {
	const { target, currentTarget } = event
	if (event.defaultPrevented) return false
	if (!(target instanceof Element) || !currentTarget.contains(target)) return false
	// A control around the whole table is not one in the row.
	const control = target.closest(INTERACTIVE)
	return control === null || !currentTarget.contains(control)
}

/**
 * DataTable — a data-driven table over the Table primitives: a `columns` def + a
 * `data` array, with built-in client-side sorting (click a `sortable` header to
 * cycle asc → desc → none), optional row click, checkbox selection for bulk
 * actions (`selectedKeys` + `onSelectedKeysChange`), rows grouped under
 * collapsible header rows (`groupBy` + `groups`), an empty state, and a phone
 * layout (`stack`) where each row becomes a list item.
 * For server-side data or paging, control the sort (`sort` + `onSortChange`),
 * set `manualSorting`, pass the page the server returned, and pair it with
 * `Pagination`.
 *
 *   <DataTable
 *     data={users}
 *     columns={[
 *       { key: "name", header: "Name", sortable: true },
 *       { key: "role", header: "Role" },
 *       { key: "joined", header: "Joined", sortable: true,
 *         sortValue: (u) => u.joinedAt, cell: (u) => formatDate(u.joinedAt) },
 *     ]}
 *   />
 */
export function DataTable<Row>({
	columns,
	data,
	rowKey,
	onRowClick,
	isRowSelected,
	selectedKeys,
	onSelectedKeysChange,
	rowSelectionLabel = () => "Select row",
	selectAllLabel = (count) => `Select all ${count} shown`,
	defaultSort,
	sort: sortProp,
	onSortChange,
	manualSorting = false,
	locale,
	empty = "No results.",
	caption,
	groupBy,
	groups,
	collapsible = true,
	expandedGroups,
	onExpandedGroupsChange,
	groupLabel,
	groupSummary,
	groupSummaryColumn,
	groupCount = true,
	stack = false,
	stackLabels = false,
	sortByLabel = "Sort by",
	sortedByLabel = "Sorted by",
	unsortedLabel = "Default order",
	sortAscendingLabel = "Sort ascending",
	sortDescendingLabel = "Sort descending",
	sortDirectionLabel = "Sort direction",
	ascendingLabel = "ascending",
	descendingLabel = "descending",
	rowAlign = "middle",
	bleed = false,
	className,
	...props
}: DataTableProps<Row>) {
	const [sortState, setSortState] = useState<DataTableSort | null>(defaultSort ?? null)
	const sort = sortProp !== undefined ? sortProp : sortState
	// Uncontrolled, the closed groups are what is held: a group that first
	// appears later (a new status in the data) starts open.
	const [closedGroups, setClosedGroups] = useState<Set<string>>(
		() => new Set((groups ?? []).filter((g) => g.defaultExpanded === false).map((g) => g.key)),
	)
	const uid = useId()
	// `<`/`>` on strings is code-point order: "Zoe" before "adam", "file10"
	// before "file2", accented letters after "z". A collator orders them the
	// way a reader does.
	const collator = useMemo(
		() => new Intl.Collator(locale, { numeric: true, sensitivity: "base" }),
		[locale],
	)

	function applySort(next: DataTableSort | null) {
		if (sortProp === undefined) setSortState(next)
		onSortChange?.(next)
	}
	function toggleSort(key: string) {
		const next: DataTableSort | null =
			sort?.key !== key
				? { key, direction: "asc" }
				: sort.direction === "asc"
					? { key, direction: "desc" }
					: null
		applySort(next)
	}

	/* Each row travels with its index in `data`, so rowKey sees the same index
	   for the React key and the selection key, sorted, grouped or not. */
	const rows = useMemo(() => {
		const entries = data.map((row, index) => ({ row, index }))
		if (!sort || manualSorting) return entries
		const col = columns.find((c) => c.key === sort.key)
		if (!col) return entries
		const getValue =
			col.sortValue ??
			((row: Row) => (row as Record<string, unknown>)[col.key])
		return entries.sort((a, b) => {
			const c = compareValues(getValue(a.row), getValue(b.row), collator)
			// Ties keep the order of `data`.
			return (sort.direction === "asc" ? c : -c) || a.index - b.index
		})
	}, [data, sort, columns, manualSorting, collator])

	/* The groups in display order, each holding its rows in sort order. */
	const sections = useMemo(() => {
		if (!groupBy) return null
		const byKey = new Map<string, { row: Row; index: number }[]>()
		for (const row of data) {
			const key = groupBy(row)
			if (!byKey.has(key)) byKey.set(key, [])
		}
		for (const entry of rows) byKey.get(groupBy(entry.row))?.push(entry)
		const listed = new Map((groups ?? []).map((g) => [g.key, g]))
		const order = [...listed.keys(), ...[...byKey.keys()].filter((k) => !listed.has(k))]
		return order
			.filter((key) => (byKey.get(key)?.length ?? 0) > 0)
			.map((key) => ({ key, group: listed.get(key), items: byKey.get(key) ?? [] }))
	}, [groupBy, groups, data, rows])

	const isExpanded = (key: string) =>
		!collapsible || (expandedGroups ? expandedGroups.has(key) : !closedGroups.has(key))
	function toggleGroup(key: string) {
		const open = isExpanded(key)
		if (!expandedGroups) {
			setClosedGroups((prev) => {
				const next = new Set(prev)
				if (open) next.add(key)
				else next.delete(key)
				return next
			})
		}
		if (onExpandedGroupsChange) {
			const next = new Set((sections ?? []).map((s) => s.key).filter(isExpanded))
			if (open) next.delete(key)
			else next.add(key)
			onExpandedGroupsChange(next)
		}
	}
	// What select-all acts on: the rows a reader can see, so a closed group's
	// rows are not checked behind its header.
	const shownRows = sections
		? sections.flatMap((s) => (isExpanded(s.key) ? s.items : []))
		: rows

	const selectable = Boolean(onSelectedKeysChange)
	// A row's key comes from its place in `data`, so it survives a re-sort, and
	// the React key and the selection key are the same value.
	const keyOf = (row: Row, index: number): DataTableRowKey => (rowKey ? rowKey(row, index) : index)
	const shownKeys = selectable ? shownRows.map((entry) => keyOf(entry.row, entry.index)) : []
	const checkedCount = selectable ? shownKeys.filter((k) => selectedKeys?.has(k)).length : 0
	const allChecked = shownKeys.length > 0 && checkedCount === shownKeys.length
	function setChecked(keys: DataTableRowKey[], checked: boolean) {
		const next = new Set(selectedKeys)
		for (const k of keys) {
			if (checked) next.add(k)
			else next.delete(k)
		}
		onSelectedKeysChange?.(next)
	}

	const span = columns.length + (selectable ? 1 : 0)
	const summaryAt = columns.findIndex((col) => col.key === groupSummaryColumn)
	const summaryColumn = summaryAt < 0 ? undefined : summaryAt + (selectable ? 1 : 0)
	const stackWidth = stack === true ? "md" : stack
	const roles = useMemo(() => (stackWidth ? stackRoles(columns) : null), [stackWidth, columns])
	const placed = new Set(roles?.values())
	const stackLeading = columns.some((col) => col.leading && roles?.get(col.key) === "primary")
	// `display: flex` on a tr drops its table role in the accessibility tree, so
	// a table that can stack states every role itself.
	const role = <T extends string>(name: T) => (stackWidth ? name : undefined)
	const baseline = rowAlign === "baseline" && "align-baseline"

	function renderCell(col: DataTableColumn<Row>, row: Row) {
		const place = roles?.get(col.key)
		const value = col.cell ? col.cell(row) : ((row as Record<string, unknown>)[col.key] as ReactNode)
		const blank = isEmpty(value)
		const content = blank && !isEmpty(col.empty) ? <span className="text-muted-foreground">{col.empty}</span> : value
		// The header is not on screen in a stacked row, so each value carries its
		// column's name for a screen reader. The title and the row's menu name themselves.
		// With `stackLabels` the name of a value under the title is on screen instead.
		const ownLine = stackLabels && (place === "secondary" || place === "meta")
		const label =
			place && place !== "primary" && place !== "action" && place !== "hidden" ? (
				ownLine && col.stackLabel !== false ? (
					<span className="hidden text-label-md text-muted-foreground table-stacked:block">
						{col.header}
						<span className="sr-only">: </span>
					</span>
				) : (
					<span className="sr-only hidden table-stacked:block">{col.header}: </span>
				)
			) : null
		return (
			<TableCell
				key={col.key}
				role={role("cell")}
				className={cn(
					// Tall enough for the mark, which is out of flow so that the cell's
					// baseline is its text's.
					col.leading && "h-[calc(var(--table-leading-w,--spacing(8))+2*var(--table-cell-py,--spacing(2.5)))]",
					baseline,
					col.align && ALIGN[col.align],
					col.className,
					place && STACK_CELL,
					place && STACK_ROLE[place],
					ownLine && STACK_OWN_LINE,
					// A lone dash under the title says nothing: the line goes. The title
					// stays, since the row is still there.
					blank && place && place !== "primary" && "table-stacked:hidden",
				)}
			>
				{label}
				{col.leading ? (
					<div className="relative ps-[calc(var(--table-leading-w,--spacing(8))+--spacing(3))] table-stacked:static table-stacked:ps-0">
						<span
							className={cn(
								"absolute inset-y-0 start-0 flex w-[var(--table-leading-w,--spacing(8))] items-center justify-start",
								"table-stacked:start-[calc(var(--table-edge-px,--spacing(3))+var(--stack-select,0px))]",
								place && place !== "primary" && "table-stacked:hidden",
							)}
						>
							{col.leading(row)}
						</span>
						{content}
					</div>
				) : (
					content
				)}
			</TableCell>
		)
	}

	function renderRow(row: Row, index: number, hidden = false) {
		const key = keyOf(row, index)
		const checked = selectable && Boolean(selectedKeys?.has(key))
		return (
			<TableRow
				key={key}
				role={role("row")}
				hidden={hidden || undefined}
				data-selected={checked || isRowSelected?.(row) ? "" : undefined}
				onClick={onRowClick ? (e) => isOwnClick(e) && onRowClick(row) : undefined}
				// A clickable row is also a keyboard stop: Tab reaches it,
				// Enter/Space activate it. Only when the row itself has focus,
				// so a control inside a cell keeps its own keys.
				tabIndex={onRowClick ? 0 : undefined}
				onKeyDown={
					onRowClick
						? (e) => {
								if (e.target !== e.currentTarget) return
								if (e.key !== "Enter" && e.key !== " ") return
								e.preventDefault()
								onRowClick(row)
							}
						: undefined
				}
				className={cn(
					// An outline, not a ring: Safari paints no box-shadow on a table row.
					onRowClick &&
						"cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
					stackWidth && STACK_ROW,
					stackWidth && bleed && STACK_RULE,
					stackWidth && selectable && "[--stack-select:--spacing(7)]",
					stackLeading &&
						"[--stack-leading:calc(var(--table-leading-w,--spacing(8))+--spacing(3))] table-stacked:min-h-[calc(var(--table-leading-w,--spacing(8))+--spacing(6))]",
					(placed.has("secondary") || placed.has("meta")) && STACK_BREAK_1,
					placed.has("secondary") && placed.has("meta") && STACK_BREAK_2,
				)}
			>
				{selectable ? (
					// A click on the box checks it; it never opens the row.
					<TableCell
						role={role("cell")}
						className={cn(
							"w-0",
							baseline,
							stackWidth && STACK_CELL,
							stackWidth &&
								"table-stacked:absolute table-stacked:inset-y-0 table-stacked:start-[var(--table-edge-px,--spacing(3))] table-stacked:flex table-stacked:items-center",
						)}
						onClick={(e) => e.stopPropagation()}
					>
						<Checkbox
							aria-label={rowSelectionLabel(row)}
							checked={checked}
							onCheckedChange={(next) => setChecked([key], next)}
							className="align-middle"
						/>
					</TableCell>
				) : null}
				{columns.map((col) => renderCell(col, row))}
			</TableRow>
		)
	}

	const selectAll = (
		<Checkbox
			aria-label={selectAllLabel(shownKeys.length)}
			checked={allChecked}
			indeterminate={checkedCount > 0 && !allChecked}
			disabled={shownKeys.length === 0}
			onCheckedChange={(checked) => setChecked(shownKeys, checked)}
			className="align-middle"
		/>
	)
	const table = (
		<Table
			bleed={bleed}
			role={role("table")}
			className={cn(stackWidth && "table-stacked:flex table-stacked:flex-col", className)}
			{...props}
		>
			{caption ? (
				<TableCaption className={stackWidth ? "table-stacked:order-last" : undefined}>{caption}</TableCaption>
			) : null}
			<TableHeader role={role("rowgroup")} className={stackWidth ? "table-stacked:hidden" : undefined}>
				<TableRow role={role("row")}>
					{selectable ? (
						<TableHead role={role("columnheader")} className="w-0">
							{selectAll}
						</TableHead>
					) : null}
					{columns.map((col) => {
						const active = sort?.key === col.key
						return (
							// The sort control is TableHead's own `sortable` part: one
							// header button for a hand-built Table and for this one.
							<TableHead
								key={col.key}
								role={role("columnheader")}
								numeric={col.align === "end"}
								sortable={col.sortable}
								sortDirection={active ? sort.direction : null}
								onSort={() => toggleSort(col.key)}
								className={cn(col.align && col.align !== "end" && ALIGN[col.align], col.className)}
							>
								{col.header}
							</TableHead>
						)
					})}
				</TableRow>
			</TableHeader>
			{rows.length === 0 ? (
				<TableBody role={role("rowgroup")} className={stackWidth ? "table-stacked:block" : undefined}>
					<TableRow role={role("row")} className={stackWidth ? "table-stacked:flex" : undefined}>
						<TableCell
							role={role("cell")}
							colSpan={span}
							// Plain text gets the breathing room; a composed node (an
							// EmptyState) brings its own, and the cell's would double it.
							className={cn(
								"text-center text-muted-foreground",
								typeof empty === "string" && "py-8",
								stackWidth && "table-stacked:w-full",
							)}
						>
							{empty}
						</TableCell>
					</TableRow>
				</TableBody>
			) : sections ? (
				sections.map(({ key, group, items }, n) => {
					const expanded = isExpanded(key)
					// By position, not key: a key with a space would split aria-controls in two.
					const bodyId = `${uid}-group-${n}`
					const groupRows = items.map((entry) => entry.row)
					const name = (
						<>
							{group?.icon}
							<span>{group?.label ?? groupLabel?.(key, groupRows) ?? key}</span>
							{groupCount ? <span className="tabular-nums text-muted-foreground">{items.length}</span> : null}
						</>
					)
					return (
						// One tbody per group: a row group to assistive tech, headed by its
						// own header row, so the group rows are never read as data rows.
						<TableBody
							key={key}
							id={bodyId}
							data-group={key}
							role={role("rowgroup")}
							className={stackWidth ? "table-stacked:block" : undefined}
						>
							<TableGroupHeader
								role={role("row")}
								colSpan={span}
								summary={groupSummary?.(key, groupRows)}
								summaryColumn={summaryColumn}
								summaryAlign={columns[summaryAt]?.align ?? "start"}
								action={group?.action}
							>
								{collapsible ? (
									<Button
										variant="ghost"
										size="xs"
										bleed="start"
										aria-expanded={expanded}
										aria-controls={bodyId}
										onClick={() => toggleGroup(key)}
										className="gap-2"
									>
										{/* Points down open and right closed, and turns between the
										    two (motion-interactive lists `rotate`), so the group reads
										    as folding rather than a glyph being swapped. */}
										<Icon
											name="chevron-down"
											className={cn(
												"text-xs text-muted-foreground motion-interactive",
												// Closed, it points along the reading direction.
												!expanded && "-rotate-90 rtl:rotate-90",
											)}
										/>
										{name}
									</Button>
								) : (
									<span className="flex min-w-0 items-center gap-2">{name}</span>
								)}
							</TableGroupHeader>
							{items.map(({ row, index }) => renderRow(row, index, !expanded))}
						</TableBody>
					)
				})
			) : (
				<TableBody role={role("rowgroup")} className={stackWidth ? "table-stacked:block" : undefined}>
					{rows.map(({ row, index }) => renderRow(row, index))}
				</TableBody>
			)}
		</Table>
	)
	if (!stackWidth) return table

	const sortable = columns.filter((col) => col.sortable)
	const sortedBy = sort ? sortable.find((col) => col.key === sort.key) : undefined
	return (
		// isolate: a sticky group header stays above its own rows and below the
		// app's bars.
		<div className={cn("isolate w-full", STACK_CONTAINER[stackWidth])}>
			{rows.length > 0 && (selectable || sortable.length > 0) ? (
				// What the header row did, for as long as it is not shown.
				<div
					className={cn(
						"hidden items-center gap-3 border-b border-border py-1 table-stacked:flex",
						!bleed && "px-[var(--table-edge-px,--spacing(3))]",
					)}
				>
					{selectable ? selectAll : null}
					{sortable.length > 0 ? (
						// One small control that says the sort, not a form field: the list
						// under it is what the reader came for.
						<Menu>
							<MenuTrigger
								render={
									<Button
										variant="ghost"
										size="sm"
										bleed="end"
										className="ms-auto min-w-0 text-muted-foreground [--button-icon:1em]"
									/>
								}
							>
								{sort && sortedBy ? (
									<>
										<span className="min-w-0 truncate">
											{sortedByLabel} <span className="text-foreground">{sortedBy.header}</span>
											<span className="sr-only">, {sort.direction === "asc" ? ascendingLabel : descendingLabel}</span>
										</span>
										{/* One arrow that turns, as the header's arrow does. */}
										<Icon
											name="arrow-up"
											className={cn("motion-interactive", sort.direction === "desc" && "rotate-180")}
										/>
									</>
								) : (
									<>
										{sortByLabel}
										<Icon name="sort" />
									</>
								)}
							</MenuTrigger>
							<MenuContent align="end">
								<MenuRadioGroup
									aria-label={sortByLabel}
									value={sortedBy?.key ?? UNSORTED}
									onValueChange={(key) =>
										applySort(key === UNSORTED ? null : { key, direction: sort?.direction ?? "asc" })
									}
								>
									<MenuRadioItem closeOnClick value={UNSORTED}>{unsortedLabel}</MenuRadioItem>
									{sortable.map((col) => (
										<MenuRadioItem closeOnClick key={col.key} value={col.key}>
											{col.header}
										</MenuRadioItem>
									))}
								</MenuRadioGroup>
								{sort && sortedBy ? (
									<>
										<MenuSeparator />
										<MenuRadioGroup
											aria-label={sortDirectionLabel}
											value={sort.direction}
											onValueChange={(direction) => applySort({ key: sort.key, direction })}
										>
											<MenuRadioItem closeOnClick value="asc">{sortAscendingLabel}</MenuRadioItem>
											<MenuRadioItem closeOnClick value="desc">{sortDescendingLabel}</MenuRadioItem>
										</MenuRadioGroup>
									</>
								) : null}
							</MenuContent>
						</Menu>
					) : null}
				</div>
			) : null}
			{/* Unclipped while stacked: a scroll frame would hold the sticky group
			    headers to itself, and nothing scrolls sideways here. */}
			<div className="table-stacked:*:data-[slot=table-frame]:overflow-visible">{table}</div>
		</div>
	)
}
DataTable.displayName = "DataTable"
