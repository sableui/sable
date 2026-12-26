import { DataTable, type DataTableColumn } from "@sableui/react"
import type { ReactNode } from "react"

interface ReadingRow {
	cells: ReactNode[]
}

/**
 * A table of words (a guide's, a component's props). On a wide page it is an
 * ordinary table on the page's own edge. Below 42rem each row becomes a list
 * item, so a phone reads every column in full instead of scrolling sideways for
 * the last one. Column headings are gone there, so each value after the first
 * carries its own.
 */
export function ReadingTable({
	head,
	rows,
	columnClassName,
	unlabeled = [],
}: {
	head: ReactNode[]
	rows: ReactNode[][]
	/** Classes for one column's cells, by its place. */
	columnClassName?: (index: number) => string | undefined
	/** Columns, by place, whose values need no heading once stacked. */
	unlabeled?: number[]
}) {
	const columns: DataTableColumn<ReadingRow>[] = head.map((header, index) => ({
		key: String(index),
		header,
		className: columnClassName?.(index),
		stackAs: index === 0 ? "primary" : index === 1 ? "secondary" : "meta",
		// Two columns read as a name and what it means, so neither needs a heading.
		stackLabel: head.length > 2 && !unlabeled.includes(index),
		cell: ({ cells }) => cells[index],
	}))
	return <DataTable bleed stack="2xl" stackLabels rowAlign="baseline" columns={columns} data={rows.map((cells) => ({ cells }))} />
}
