"use client"

import { type ComponentPropsWithRef, createContext, type ReactNode, useContext } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { useDensity } from "../../lib/density"
import { Button } from "../button/button"

/** Whether the enclosing Table bleeds; its rows and cells then draw their rules themselves. */
const TableBleedContext = createContext(false)

/**
 * A bleeding table's row runs past the container so its fill can, while the
 * rule under it stops at the container's edge. A tr's border cannot be inset,
 * so each cell draws its stretch of the rule and the outer two start and end at
 * the text. Each group's last row has none, as its border has none.
 */
const BLEED_CELL = [
	"relative after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border after:content-['']",
	"first:after:start-[var(--table-edge-px,--spacing(3))] last:after:end-[var(--table-edge-px,--spacing(3))]",
	"[tbody>tr:last-child>&]:after:hidden [tfoot>tr:last-child>&]:after:hidden",
].join(" ")

/** The rule above a group heading or a footer. It lies on the rule of the row above, so two never show. */
const BLEED_CELL_TOP = [
	"before:pointer-events-none before:absolute before:inset-x-0 before:-top-px before:h-px before:bg-border before:content-['']",
	"first:before:start-[var(--table-edge-px,--spacing(3))] last:before:end-[var(--table-edge-px,--spacing(3))]",
].join(" ")

export interface TableProps extends ComponentPropsWithRef<"table"> {
	/**
	 * For a table that stands on the page, not in a card: the outer columns' text
	 * and the row rules sit on the container's edge, in line with the heading
	 * above, and only the hover and selected fills (and a group's band) run past
	 * it, by `--table-edge-px`. In a card, use `<CardContent flush>` instead.
	 * @default false
	 */
	bleed?: boolean
}

/**
 * Styled native table. Wraps the <table> in a horizontally scrollable frame so
 * wide tables stay responsive without breaking layout. Caption renders at the
 * bottom. No rounding on cells; rows are separated by hairline borders.
 *
 * Density-aware. The head height and the cells' block padding read
 * `--table-head-h` / `--table-cell-py`, which the compact scope sets (28px
 * head, 32px rows), and the cells' type follows the register: body-sm on a
 * page, the 12px ui reading tier in a workspace — a row is the content a
 * tracker is read for, so it takes prose weight, not the 11px supporting tier
 * the compact remap would otherwise give body-sm.
 */
export function Table({ className, bleed = false, ...props }: TableProps) {
	const tier = useDensity() === "compact" ? "text-ui-body" : "text-body-sm"
	return (
		// Thin scrollbar so a wide table's horizontal bar reads as part of the
		// table rather than as chrome, and contained overscroll so swiping past
		// the last column does not trigger the browser's back gesture. Positioned,
		// so it contains what is positioned inside it: a cell's sr-only text is
		// absolute, and without this it escaped the frame's clipping and widened
		// the page itself (642px at 390).
		<div
			data-slot="table-frame"
			data-bleed={bleed ? "" : undefined}
			className={cn(
				"relative w-full overflow-x-auto overscroll-x-contain scrollbar-quiet",
				bleed &&
					"mx-[calc(-1*var(--table-edge-px,--spacing(3)))] w-[calc(100%+2*var(--table-edge-px,--spacing(3)))]",
			)}
		>
			<TableBleedContext.Provider value={bleed}>
				<table
					className={cn("w-full caption-bottom", tier, className)}
					{...props}
				/>
			</TableBleedContext.Provider>
		</div>
	)
}
Table.displayName = "Table"

export function TableHeader({
	className,
	...props
}: ComponentPropsWithRef<"thead">) {
	const bleed = useContext(TableBleedContext)
	return <thead className={cn(!bleed && "[&_tr]:border-b", className)} {...props} />
}
TableHeader.displayName = "TableHeader"

export function TableBody({
	className,
	...props
}: ComponentPropsWithRef<"tbody">) {
	return (
		<tbody className={cn("[&_tr:last-child]:border-0", className)} {...props} />
	)
}
TableBody.displayName = "TableBody"

/** The footer's rule, drawn by its first row's cells as BLEED_CELL_TOP draws a group heading's. */
const BLEED_FOOTER = [
	"[&>tr:first-child>*]:before:pointer-events-none [&>tr:first-child>*]:before:absolute [&>tr:first-child>*]:before:inset-x-0 [&>tr:first-child>*]:before:-top-px [&>tr:first-child>*]:before:h-px [&>tr:first-child>*]:before:bg-border [&>tr:first-child>*]:before:content-['']",
	"[&>tr:first-child>*:first-child]:before:start-[var(--table-edge-px,--spacing(3))] [&>tr:first-child>*:last-child]:before:end-[var(--table-edge-px,--spacing(3))]",
].join(" ")

export function TableFooter({
	className,
	...props
}: ComponentPropsWithRef<"tfoot">) {
	const bleed = useContext(TableBleedContext)
	return (
		<tfoot
			className={cn(
				"border-border bg-muted/50 text-label-md [&>tr]:last:border-b-0",
				bleed ? BLEED_FOOTER : "border-t",
				className,
			)}
			{...props}
		/>
	)
}
TableFooter.displayName = "TableFooter"

/**
 * A table row. Body rows hover-lift; header and footer rows stay still, since
 * nothing there responds to a click on the row. Mark the selected row with
 * `data-selected`.
 *
 * The selected fill is painted by the cells, each spilling 1px into the next
 * (a box-shadow, so layout does not move). A row's own background is painted
 * per cell at fractional widths, and a dogfood build saw 1px dark seams at
 * cell boundaries on the selected row, the one users look at most. The spill
 * covers any such gap; the fill is opaque in every theme, so the overlap does
 * not show. Hover stays on the row: it is translucent, where an overlap would.
 */
export function TableRow({ className, ...props }: ComponentPropsWithRef<"tr">) {
	const bleed = useContext(TableBleedContext)
	return (
		<tr
			className={cn(
				"border-border motion-interactive [tbody>&:hover]:bg-muted/50",
				!bleed && "border-b",
				"*:motion-interactive data-[selected]:*:bg-muted data-[selected]:*:shadow-[1px_0_0_var(--muted)]",
				className,
			)}
			{...props}
		/>
	)
}
TableRow.displayName = "TableRow"

/**
 * A numeric column: end-aligned so the place values line up, with tabular
 * figures so every digit is the same width. Put it on the header and the cells
 * of the column alike, so the label sits over the numbers' edge.
 */
const NUMERIC = "text-end tabular-nums"

export type TableSortDirection = "asc" | "desc"

export interface TableHeadProps extends ComponentPropsWithRef<"th"> {
	/** A numeric column — end-aligned, tabular figures. Set it on the column's cells too. */
	numeric?: boolean
	/**
	 * Make the header a sort control: its content becomes a button that calls
	 * `onSort`. At rest it shows an up-and-down mark (it can be sorted); as the
	 * sort, one arrow that turns for the direction, in full ink. The table does no
	 * sorting itself — order the rows in your handler (DataTable does this for you).
	 */
	sortable?: boolean
	/** The column's current sort, or `null`/unset when another column (or none) is sorted. Sets `aria-sort`. */
	sortDirection?: TableSortDirection | null
	/** Called when a sortable header is activated. You decide the next direction. */
	onSort?: () => void
}

/**
 * A column header cell. `sortable` turns its content into the sort control:
 * a ghost button on the column's text edge. The column that is the sort takes
 * full ink and one arrow that rotates between ascending and descending, with
 * `aria-sort` on the cell; the others show a quiet up-and-down mark.
 */
export function TableHead({
	className,
	numeric = false,
	sortable = false,
	sortDirection,
	onSort,
	children,
	...props
}: TableHeadProps) {
	const bleed = useContext(TableBleedContext)
	return (
		<th
			aria-sort={
				sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : undefined
			}
			className={cn(
				"h-[var(--table-head-h,--spacing(10))] px-3 text-start align-middle text-label-md text-muted-foreground first:ps-[var(--table-edge-px,--spacing(3))] last:pe-[var(--table-edge-px,--spacing(3))]",
				bleed && BLEED_CELL,
				numeric && NUMERIC,
				className,
			)}
			{...props}
		>
			{sortable ? (
				// The negative inline margin cancels Button's padding so the label
				// stays on the column's text edge; the header's own type and ink win
				// over Button's action tier. In a numeric column the arrow leads,
				// so the LABEL is what sits on the numbers' edge.
				<Button
					variant="ghost"
					size="xs"
					onClick={onSort}
					className={cn(
						"-mx-2 gap-1 text-label-md hover:text-foreground [--button-icon:1em]",
						sortDirection ? "text-foreground" : "text-muted-foreground",
						numeric && "flex-row-reverse",
					)}
				>
					{children}
					{/* An arrow, not a chevron: a chevron beside a label reads as "opens
					    a menu", and its wide angle looks a size too big next to header
					    text. It takes the label's own size (1em), so it never
					    outgrows the words. One arrow that turns, not two glyphs swapped: flipping asc to
					    desc rotates the mark (motion-interactive lists `rotate`), so the
					    reader sees the same column reverse rather than a different icon
					    land in its place. */}
					{sortDirection ? (
						<Icon
							name="arrow-up"
							className={cn("motion-interactive", sortDirection === "desc" && "rotate-180")}
						/>
					) : (
						// A different mark, not the same arrow dimmed: a resting
						// arrow-up read as "sorted ascending" on every column. 60% is
						// still a visible mark (30% fell under 3:1).
						<Icon name="sort" className="opacity-60" />
					)}
				</Button>
			) : (
				children
			)}
		</th>
	)
}
TableHead.displayName = "TableHead"

export interface TableCellProps extends ComponentPropsWithRef<"td"> {
	/** A numeric cell — end-aligned, tabular figures. Match the column's header. */
	numeric?: boolean
}

/** A body cell. */
export function TableCell({ className, numeric = false, ...props }: TableCellProps) {
	const bleed = useContext(TableBleedContext)
	return (
		<td
			className={cn(
				"px-3 py-[var(--table-cell-py,--spacing(2.5))] align-middle first:ps-[var(--table-edge-px,--spacing(3))] last:pe-[var(--table-edge-px,--spacing(3))]",
				bleed && BLEED_CELL,
				numeric && NUMERIC,
				className,
			)}
			{...props}
		/>
	)
}
TableCell.displayName = "TableCell"

export interface TableGroupHeaderProps extends Omit<ComponentPropsWithRef<"tr">, "children"> {
	/** How many columns the table has; the header spans them all. */
	colSpan: number
	/** The group's name: a date, a status, an owner. */
	children: ReactNode
	/** A figure for the group on the end edge, over the numbers it sums (a day's total). */
	summary?: ReactNode
	/**
	 * Which column the summary sits under, counting every column from 0 (a
	 * checkbox column too). Without it, or at 0, the summary ends at the row's edge.
	 */
	summaryColumn?: number
	/** How that column's values line up. @default "end" */
	summaryAlign?: "start" | "center" | "end"
	/** Trailing controls, after the summary. */
	action?: ReactNode
}

const SUMMARY_ALIGN = { start: "text-start", center: "text-center", end: "text-end" } as const

/**
 * The heading of a group of rows: a quiet band across every column, holding the
 * group's name and, on the end edge, its total or its controls. Give each group
 * its own TableBody and put this row first, so assistive tech reads it as that
 * row group's header and never as a data row. In a stacked DataTable it is a
 * section heading that sticks while its rows scroll (`--table-sticky-top` clears
 * a fixed bar above it).
 */
export function TableGroupHeader({
	colSpan,
	children,
	summary,
	summaryColumn = 0,
	summaryAlign = "end",
	action,
	className,
	...props
}: TableGroupHeaderProps) {
	const bleed = useContext(TableBleedContext)
	const inColumn = summary != null && summaryColumn > 0 && summaryColumn < colSpan
	// What is left of the row after the summary's column holds the controls; with
	// nothing left they stay beside the name.
	const rest = inColumn ? colSpan - summaryColumn - 1 : 0
	const ownSummary = summary != null && !inColumn
	const ownAction = action && rest === 0 ? action : null
	const band = cn(
		"h-auto bg-muted/50 py-1 text-label-md text-foreground table-stacked:bg-muted",
		bleed && BLEED_CELL_TOP,
	)
	return (
		// The band is painted by the cell and the row's hover is cancelled: the
		// header row answers through what is in it, not as a row.
		<TableRow
			data-group-header=""
			className={cn(
				"[tbody>&:hover]:bg-transparent",
				!bleed && "border-t",
				"table-stacked:sticky table-stacked:top-(--table-sticky-top,0px) table-stacked:z-10 table-stacked:flex",
				className,
			)}
			{...props}
		>
			{/* Stacked, the band is opaque: rows scroll under it. Beside a summary
			    cell it spills 1px, as TableRow's selected fill does, so no seam shows. */}
			<TableHead
				role="rowheader"
				scope="rowgroup"
				colSpan={inColumn ? summaryColumn : colSpan}
				className={cn(band, inColumn ? "table-stacked:min-w-0 table-stacked:flex-1 table-stacked:shadow-[1px_0_0_var(--muted)]" : "table-stacked:w-full")}
			>
				<div className="flex min-w-0 items-center justify-between gap-2 table-stacked:min-h-(--control-xs)">
					{children}
					{ownSummary || ownAction ? (
						<div className="flex shrink-0 items-center gap-1">
							{ownSummary ? <span className="tabular-nums">{summary}</span> : null}
							{ownAction}
						</div>
					) : null}
				</div>
			</TableHead>
			{inColumn ? (
				<TableCell
					role="cell"
					data-slot="group-summary"
					className={cn(band, "tabular-nums table-stacked:content-center", SUMMARY_ALIGN[summaryAlign])}
				>
					{summary}
				</TableCell>
			) : null}
			{rest > 0 ? (
				// Stacked, there are no columns left to stand for.
				<TableCell role="cell" colSpan={rest} className={cn(band, !action && "table-stacked:hidden")}>
					{action ? <div className="flex items-center justify-end gap-1">{action}</div> : null}
				</TableCell>
			) : null}
		</TableRow>
	)
}
TableGroupHeader.displayName = "TableGroupHeader"

/**
 * A bottom caption describing the table. It is the table's last band, so it is
 * built like one: a hairline above it closes off the last row (TableBody drops
 * that row's own border), it sits on the cells' text edge (`--table-edge-px`,
 * so it lines up inside a flush Card too), and it has room below it rather
 * than touching whatever contains the table. Start-aligned, not the browser's
 * centred default — it reads with the cells, not as a title under them.
 */
export function TableCaption({
	className,
	...props
}: ComponentPropsWithRef<"caption">) {
	const bleed = useContext(TableBleedContext)
	return (
		<caption
			className={cn(
				"border-t border-border py-3 text-start text-caption text-muted-foreground",
				// Bleeding, its rule stops at the text like every other.
				bleed
					? "mx-[var(--table-edge-px,--spacing(3))]"
					: "ps-[var(--table-edge-px,--spacing(3))] pe-[var(--table-edge-px,--spacing(3))]",
				className,
			)}
			{...props}
		/>
	)
}
TableCaption.displayName = "TableCaption"
