import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { renderWithProviders, screen } from "../../test/render"
import { MenuItem } from "../menu"
import { OverflowMenu } from "../overflow-menu"
import { DataTable, type DataTableColumn } from "./data-table"

type Row = { name: string; age: number }
const data: Row[] = [
	{ name: "Carol", age: 30 },
	{ name: "Alice", age: 25 },
	{ name: "Bob", age: 35 },
]
const columns: DataTableColumn<Row>[] = [
	{ key: "name", header: "Name", sortable: true },
	{ key: "age", header: "Age", sortable: true },
]

/** The first-cell (Name) text of each body row, in render order. */
function rowNames() {
	return screen
		.getAllByRole("row")
		.slice(1)
		.map((r) => r.querySelector("td")?.textContent)
}

describe("DataTable", () => {
	it("renders the rows and cycles sort asc → desc on header click", async () => {
		const user = userEvent.setup()
		renderWithProviders(<DataTable data={data} columns={columns} />)
		expect(rowNames()).toEqual(["Carol", "Alice", "Bob"])

		await user.click(screen.getByRole("button", { name: /Name/ }))
		expect(rowNames()).toEqual(["Alice", "Bob", "Carol"])

		await user.click(screen.getByRole("button", { name: /Name/ }))
		expect(rowNames()).toEqual(["Carol", "Bob", "Alice"])
	})

	it("sets aria-sort on the active column", async () => {
		const user = userEvent.setup()
		renderWithProviders(<DataTable data={data} columns={columns} />)
		await user.click(screen.getByRole("button", { name: /Age/ }))
		expect(
			screen.getByRole("columnheader", { name: /Age/ }),
		).toHaveAttribute("aria-sort", "ascending")
	})

	it("renders the empty state spanning the columns", () => {
		renderWithProviders(
			<DataTable data={[]} columns={columns} empty="Nothing here" />,
		)
		expect(screen.getByText("Nothing here")).toBeInTheDocument()
	})

	it("leaves a click on a control in the row, or in a menu it opened, to that control", async () => {
		const user = userEvent.setup()
		const onRowClick = vi.fn()
		const onRename = vi.fn()
		const withMenu: DataTableColumn<Row>[] = [
			...columns,
			{ key: "site", header: "Site", cell: (r) => <a href={`#${r.name}`}><span>{r.name}'s site</span></a> },
			{
				key: "menu",
				header: "Actions",
				cell: (r) => (
					<OverflowMenu label={`Actions for ${r.name}`}>
						<MenuItem onClick={onRename}>Rename</MenuItem>
					</OverflowMenu>
				),
			},
		]
		renderWithProviders(<DataTable data={data} columns={withMenu} onRowClick={onRowClick} />)
		await user.click(screen.getByText("Alice's site"))
		await user.click(screen.getByRole("button", { name: "Actions for Alice" }))
		// Portaled: outside the row's DOM, but still inside it in React's tree.
		await user.click(await screen.findByRole("menuitem", { name: "Rename" }))
		expect(onRename).toHaveBeenCalledOnce()
		expect(onRowClick).not.toHaveBeenCalled()
		await user.click(screen.getByText("25"))
		expect(onRowClick).toHaveBeenCalledExactlyOnceWith(data[1])
	})

	it("fires onRowClick with the row", async () => {
		const user = userEvent.setup()
		const onRowClick = vi.fn()
		renderWithProviders(
			<DataTable data={data} columns={columns} onRowClick={onRowClick} />,
		)
		await user.click(screen.getByText("Alice"))
		expect(onRowClick).toHaveBeenCalledWith({ name: "Alice", age: 25 })
	})
})

describe("DataTable selection", () => {
	function Selectable({ onRowClick }: { onRowClick?: (row: Row) => void }) {
		const [keys, setKeys] = useState<Set<string | number>>(new Set())
		return (
			<>
				<DataTable
					columns={columns}
					data={data}
					rowKey={(r) => r.name}
					selectedKeys={keys}
					onSelectedKeysChange={setKeys}
					rowSelectionLabel={(r) => `Select ${r.name}`}
					onRowClick={onRowClick}
				/>
				<output>{[...keys].sort().join(",")}</output>
			</>
		)
	}

	it("checks rows by key, and select-all goes mixed, then all, then none", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Selectable />)
		const all = screen.getByRole("checkbox", { name: "Select all 3 shown" })
		await user.click(screen.getByRole("checkbox", { name: "Select Bob" }))
		expect(screen.getByRole("status")).toHaveTextContent("Bob")
		expect(all).toHaveAttribute("aria-checked", "mixed")
		expect(screen.getByRole("checkbox", { name: "Select Bob" }).closest("tr")).toHaveAttribute("data-selected")
		await user.click(all)
		expect(screen.getByRole("status")).toHaveTextContent("Alice,Bob,Carol")
		expect(all).toHaveAttribute("aria-checked", "true")
		await user.click(all)
		expect(screen.getByRole("status")).toHaveTextContent(/^$/)
	})

	it("keeps a row's key through a re-sort", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Selectable />)
		await user.click(screen.getByRole("checkbox", { name: "Select Carol" }))
		await user.click(screen.getByRole("button", { name: /Name/ }))
		expect(screen.getByRole("checkbox", { name: "Select Carol" })).toHaveAttribute("aria-checked", "true")
		expect(screen.getByRole("checkbox", { name: "Select Alice" })).toHaveAttribute("aria-checked", "false")
	})

	it("checking a box does not open the row", async () => {
		const user = userEvent.setup()
		const onRowClick = vi.fn()
		renderWithProviders(<Selectable onRowClick={onRowClick} />)
		await user.click(screen.getByRole("checkbox", { name: "Select Alice" }))
		expect(onRowClick).not.toHaveBeenCalled()
		expect(screen.getByRole("status")).toHaveTextContent("Alice")
	})

	it("adds no checkbox column without onSelectedKeysChange", () => {
		renderWithProviders(<DataTable columns={columns} data={data} />)
		expect(screen.queryAllByRole("checkbox")).toHaveLength(0)
	})
})

describe("DataTable groups", () => {
	type Issue = { id: string; title: string; status: string; rank: number }
	const issues: Issue[] = [
		{ id: "A-3", title: "Gamma", status: "done", rank: 3 },
		{ id: "A-1", title: "Alpha", status: "todo", rank: 1 },
		{ id: "A-4", title: "Delta", status: "doing", rank: 4 },
		{ id: "A-2", title: "Beta", status: "todo", rank: 2 },
		{ id: "A-5", title: "Epsilon", status: "triage", rank: 5 },
	]
	const issueColumns: DataTableColumn<Issue>[] = [
		{ key: "title", header: "Title", sortable: true },
		{ key: "rank", header: "Rank", sortable: true },
	]
	const groups = [
		{ key: "doing", label: "In progress" },
		{ key: "todo", label: "Todo", action: <button type="button">Add to Todo</button> },
		{ key: "done", label: "Done", defaultExpanded: false },
		{ key: "cancelled", label: "Cancelled" },
	]

	/** Group labels and the titles under each, in render order. Hidden rows are marked. */
	function layout() {
		return [...document.querySelectorAll("tbody")].map((body) => {
			const [header, ...rest] = [...body.querySelectorAll("tr")]
			return {
				group: header.querySelector("th")?.textContent,
				rows: rest.map((r) => `${r.querySelector("td")?.textContent}${r.hidden ? " (hidden)" : ""}`),
			}
		})
	}

	it("shares one header across the groups, in the listed order, unlisted groups last", () => {
		renderWithProviders(<DataTable data={issues} columns={issueColumns} rowKey={(i) => i.id} groupBy={(i) => i.status} groups={groups} />)
		expect(document.querySelectorAll("thead")).toHaveLength(1)
		expect(layout()).toEqual([
			{ group: "In progress1", rows: ["Delta"] },
			{ group: "Todo2Add to Todo", rows: ["Alpha", "Beta"] },
			{ group: "Done1", rows: ["Gamma (hidden)"] },
			{ group: "triage1", rows: ["Epsilon"] },
		])
		// A group header is a rowgroup header, not a column header.
		expect(screen.getAllByRole("rowheader").map((h) => h.getAttribute("scope"))).toEqual(["rowgroup", "rowgroup", "rowgroup", "rowgroup"])
	})

	it("opens and closes a group from its header", async () => {
		const user = userEvent.setup()
		renderWithProviders(<DataTable data={issues} columns={issueColumns} groupBy={(i) => i.status} groups={groups} />)
		const todo = screen.getByRole("button", { name: /^Todo/ })
		expect(todo).toHaveAttribute("aria-expanded", "true")
		expect(document.getElementById(todo.getAttribute("aria-controls") ?? "")?.tagName).toBe("TBODY")
		await user.click(todo)
		expect(todo).toHaveAttribute("aria-expanded", "false")
		expect(layout()[1].rows).toEqual(["Alpha (hidden)", "Beta (hidden)"])
		await user.click(screen.getByRole("button", { name: /^Done/ }))
		expect(layout()[2].rows).toEqual(["Gamma"])
	})

	it("reports open groups when controlled", async () => {
		const user = userEvent.setup()
		const onExpandedGroupsChange = vi.fn()
		renderWithProviders(
			<DataTable
				data={issues}
				columns={issueColumns}
				groupBy={(i) => i.status}
				expandedGroups={new Set(["todo"])}
				onExpandedGroupsChange={onExpandedGroupsChange}
			/>,
		)
		expect(layout().map((g) => g.rows.every((r) => r.endsWith("(hidden)")))).toEqual([true, false, true, true])
		await user.click(screen.getByRole("button", { name: /done/ }))
		expect([...onExpandedGroupsChange.mock.calls[0][0]].sort()).toEqual(["done", "todo"])
	})

	it("renders plain group headers when not collapsible", () => {
		renderWithProviders(<DataTable data={issues} columns={issueColumns} groupBy={(i) => i.status} groups={groups} collapsible={false} />)
		expect(screen.queryByRole("button", { name: /^Todo/ })).toBeNull()
		expect(layout()[2].rows).toEqual(["Gamma"])
	})

	it("sorts within each group", async () => {
		const user = userEvent.setup()
		renderWithProviders(<DataTable data={issues} columns={issueColumns} groupBy={(i) => i.status} groups={groups} />)
		await user.click(screen.getByRole("button", { name: /Rank/ }))
		await user.click(screen.getByRole("button", { name: /Rank/ }))
		expect(layout()[1].rows).toEqual(["Beta", "Alpha"])
		expect(layout()[0].group).toBe("In progress1")
	})

	it("selects across groups; select-all takes only the rows in open groups", async () => {
		const user = userEvent.setup()
		function Selectable() {
			const [keys, setKeys] = useState<Set<string | number>>(new Set())
			return (
				<>
					<DataTable
						data={issues}
						columns={issueColumns}
						rowKey={(i) => i.id}
						groupBy={(i) => i.status}
						groups={groups}
						selectedKeys={keys}
						onSelectedKeysChange={setKeys}
						rowSelectionLabel={(i) => `Select ${i.title}`}
					/>
					<output>{[...keys].sort().join(",")}</output>
				</>
			)
		}
		renderWithProviders(<Selectable />)
		await user.click(screen.getByRole("checkbox", { name: "Select Delta" }))
		await user.click(screen.getByRole("checkbox", { name: "Select Beta" }))
		expect(screen.getByRole("status")).toHaveTextContent("A-2,A-4")
		// Done is closed, so its row is not among the four shown.
		const all = screen.getByRole("checkbox", { name: "Select all 4 shown" })
		await user.click(all)
		expect(screen.getByRole("status")).toHaveTextContent("A-1,A-2,A-4,A-5")
	})

	it("opens a row from the keyboard inside a group", async () => {
		const user = userEvent.setup()
		const onRowClick = vi.fn()
		renderWithProviders(<DataTable data={issues} columns={issueColumns} groupBy={(i) => i.status} onRowClick={onRowClick} />)
		screen.getByText("Delta").closest("tr")?.focus()
		await user.keyboard("{Enter}")
		expect(onRowClick).toHaveBeenCalledWith(issues[2])
	})

	it("shows the empty state, not group headers, with no rows", () => {
		renderWithProviders(<DataTable data={[] as Issue[]} columns={issueColumns} groupBy={(i) => i.status} groups={groups} empty="No issues" />)
		expect(screen.getByText("No issues")).toBeInTheDocument()
		expect(screen.queryAllByRole("rowheader")).toHaveLength(0)
	})
})

describe("DataTable controlled sort", () => {
	it("sorts by the `sort` prop and reports header clicks through onSortChange", async () => {
		const user = userEvent.setup()
		const onSortChange = vi.fn()
		const { rerender } = renderWithProviders(
			<DataTable data={data} columns={columns} sort={{ key: "age", direction: "desc" }} onSortChange={onSortChange} />,
		)
		expect(rowNames()).toEqual(["Bob", "Carol", "Alice"])
		expect(screen.getByRole("columnheader", { name: /Age/ })).toHaveAttribute("aria-sort", "descending")

		// Controlled: the click reports the next step and changes nothing by itself.
		await user.click(screen.getByRole("button", { name: /Age/ }))
		expect(onSortChange).toHaveBeenLastCalledWith(null)
		expect(rowNames()).toEqual(["Bob", "Carol", "Alice"])
		await user.click(screen.getByRole("button", { name: /Name/ }))
		expect(onSortChange).toHaveBeenLastCalledWith({ key: "name", direction: "asc" })

		rerender(<DataTable data={data} columns={columns} sort={null} onSortChange={onSortChange} />)
		expect(rowNames()).toEqual(["Carol", "Alice", "Bob"])
		expect(screen.getByRole("columnheader", { name: /Age/ })).not.toHaveAttribute("aria-sort")
	})

	it("reports clicks while uncontrolled too", async () => {
		const user = userEvent.setup()
		const onSortChange = vi.fn()
		renderWithProviders(<DataTable data={data} columns={columns} onSortChange={onSortChange} />)
		await user.click(screen.getByRole("button", { name: /Name/ }))
		expect(onSortChange).toHaveBeenLastCalledWith({ key: "name", direction: "asc" })
		expect(rowNames()).toEqual(["Alice", "Bob", "Carol"])
	})

	it("leaves the rows in the order given with manualSorting, and still shows the sort", () => {
		// A server already sorted this page by age descending.
		const page = [data[2], data[0], data[1]]
		renderWithProviders(
			<DataTable data={page} columns={columns} sort={{ key: "name", direction: "asc" }} manualSorting />,
		)
		expect(rowNames()).toEqual(["Bob", "Carol", "Alice"])
		expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "ascending")
	})
})

describe("DataTable string order", () => {
	type File = { name: string }
	const fileColumns: DataTableColumn<File>[] = [{ key: "name", header: "Name", sortable: true }]

	it("compares as a reader does: case-blind, digits by value, accents beside their letter", () => {
		const files: File[] = [{ name: "Zoe" }, { name: "file10" }, { name: "Éclair" }, { name: "adam" }, { name: "file2" }, { name: "eclipse" }]
		renderWithProviders(
			<DataTable data={files} columns={fileColumns} defaultSort={{ key: "name", direction: "asc" }} locale="en" />,
		)
		expect(rowNames()).toEqual(["adam", "Éclair", "eclipse", "file2", "file10", "Zoe"])
	})

	it("keeps the order of data for equal values", () => {
		const files: File[] = [{ name: "b" }, { name: "A" }, { name: "a" }]
		renderWithProviders(<DataTable data={files} columns={fileColumns} defaultSort={{ key: "name", direction: "asc" }} />)
		expect(rowNames()).toEqual(["A", "a", "b"])
	})
})

describe("DataTable rowKey", () => {
	it("always receives the row's index in data, never its sorted position", async () => {
		const user = userEvent.setup()
		const seen = new Map<string, Set<number>>()
		const rowKey = (row: Row, index: number) => {
			if (!seen.has(row.name)) seen.set(row.name, new Set())
			seen.get(row.name)?.add(index)
			return `${row.name}-${index}`
		}
		function Selectable() {
			const [keys, setKeys] = useState<Set<string | number>>(new Set())
			return <DataTable data={data} columns={columns} rowKey={rowKey} selectedKeys={keys} onSelectedKeysChange={setKeys} rowSelectionLabel={(r) => `Select ${r.name}`} />
		}
		renderWithProviders(<Selectable />)
		await user.click(screen.getByRole("button", { name: /Name/ }))
		await user.click(screen.getByRole("checkbox", { name: "Select Alice" }))
		expect(screen.getByRole("checkbox", { name: "Select Alice" })).toHaveAttribute("aria-checked", "true")
		expect(Object.fromEntries([...seen].map(([k, v]) => [k, [...v]]))).toEqual({ Carol: [0], Alice: [1], Bob: [2] })
	})
})

describe("DataTable root", () => {
	it("forwards ref and DOM props to the table", () => {
		let table: HTMLTableElement | null = null
		renderWithProviders(
			<DataTable
				data={data}
				columns={columns}
				ref={(el) => {
					table = el
				}}
				aria-label="People"
				data-testid="people"
			/>,
		)
		expect(screen.getByRole("table", { name: "People" })).toBe(screen.getByTestId("people"))
		expect(table).toBe(screen.getByTestId("people"))
	})
})

describe("DataTable stack", () => {
	type Charge = { id: string; merchant: string; category: string; day: string; amount: number }
	const charges: Charge[] = [
		{ id: "c1", merchant: "Northline Rail", category: "Travel", day: "2026-10-12", amount: 64 },
		{ id: "c2", merchant: "Alder Cafe", category: "Food", day: "2026-10-12", amount: 9 },
		{ id: "c3", merchant: "Paper & Co", category: "Office", day: "2026-10-11", amount: 31 },
	]
	const chargeColumns: DataTableColumn<Charge>[] = [
		{ key: "merchant", header: "Merchant", sortable: true, leading: (c) => <i data-testid="mark">{c.merchant[0]}</i> },
		{ key: "category", header: "Category" },
		{ key: "day", header: "Date", sortable: true },
		{ key: "amount", header: "Amount", align: "end", sortable: true },
		{ key: "menu", header: <span className="sr-only">Actions</span>, align: "end", cell: (c) => <button type="button">{`Actions for ${c.merchant}`}</button> },
	]
	/** The line each cell of the first body row takes when stacked, read from its flex order. */
	const orders = () =>
		[...(document.querySelector("tbody tr")?.querySelectorAll("td") ?? [])].map(
			(td) => td.className.match(/table-stacked:(order-\d|hidden)/)?.[1],
		)
	const merchants = () => [...document.querySelectorAll("tbody tr td:first-child")].map((td) => td.textContent?.slice(1))

	it("changes nothing without `stack`", () => {
		const { container } = renderWithProviders(<DataTable data={charges} columns={chargeColumns} />)
		expect(container.querySelector("[class*='@container/table']")).toBeNull()
		expect(container.querySelector("td")).not.toHaveAttribute("role")
		expect(container.querySelector("td")?.className).not.toContain("table-stacked")
		expect(screen.queryByRole("button", { name: /^Sort/ })).toBeNull()
	})

	it("infers each column's place: title, detail, meta, value and the row's menu", () => {
		renderWithProviders(<DataTable data={charges} columns={chargeColumns} stack />)
		expect(orders()).toEqual(["order-1", "order-5", "order-7", "order-2", "order-3"])
	})

	describe("stackLabels", () => {
		const row = () => [...(document.querySelector("tbody tr")?.querySelectorAll("td") ?? [])]
		/** The column name a cell prints while stacked, as opposed to one only a screen reader hears. */
		const printed = (td: Element) => td.querySelector(".table-stacked\\:block:not(.sr-only)")?.firstChild?.textContent

		it("is off by default: names are for screen readers and values share lines", () => {
			renderWithProviders(<DataTable data={charges} columns={chargeColumns} stack />)
			expect(row().map(printed)).toEqual([undefined, undefined, undefined, undefined, undefined])
			expect(row().some((td) => td.classList.contains("table-stacked:basis-full"))).toBe(false)
		})

		it("prints the names of the values under the title, each on its own line", () => {
			renderWithProviders(<DataTable data={charges} columns={chargeColumns} stack stackLabels />)
			// merchant is the title, amount the trailing value, menu the action.
			expect(row().map(printed)).toEqual([undefined, "Category", "Date", undefined, undefined])
			expect(row().map((td) => td.classList.contains("table-stacked:basis-full"))).toEqual([false, true, true, false, false])
			expect(row()[1]).toHaveTextContent("Category: Travel")
		})

		it("leaves a column's name to screen readers with `stackLabel: false`, on its own line still", () => {
			const columns = chargeColumns.map((c) => (c.key === "day" ? { ...c, stackLabel: false } : c))
			renderWithProviders(<DataTable data={charges} columns={columns} stack stackLabels />)
			expect(printed(row()[2])).toBeUndefined()
			expect(row()[2]).toHaveTextContent("Date: 2026-10-12")
			expect(row()[2]).toHaveClass("table-stacked:basis-full")
		})

		it("changes nothing without `stack`", () => {
			renderWithProviders(<DataTable data={charges} columns={chargeColumns} stackLabels />)
			expect(row().map(printed)).toEqual([undefined, undefined, undefined, undefined, undefined])
			expect(row().map((td) => td.textContent)).toEqual(["NNorthline Rail", "Travel", "2026-10-12", "64", "Actions for Northline Rail"])
		})
	})

	it("takes `stackAs` over the inferred place", () => {
		const custom = chargeColumns.map((c) =>
			c.key === "merchant" ? { ...c, stackAs: "secondary" as const } : c.key === "category" ? { ...c, stackAs: "primary" as const } : c.key === "day" ? { ...c, stackAs: "hidden" as const } : c,
		)
		renderWithProviders(<DataTable data={charges} columns={custom} stack />)
		expect(orders()).toEqual(["order-5", "order-1", "hidden", "order-2", "order-3"])
	})

	it("names its container after the width", () => {
		const { container, rerender } = renderWithProviders(<DataTable data={charges} columns={chargeColumns} stack />)
		expect(container.firstElementChild).toHaveClass("@container/table-md")
		rerender(<DataTable data={charges} columns={chargeColumns} stack="2xl" />)
		expect(container.firstElementChild).toHaveClass("@container/table-2xl")
	})

	it("states the table's roles and labels each value with its column", () => {
		renderWithProviders(<DataTable data={charges} columns={chargeColumns} stack aria-label="Charges" />)
		expect(screen.getByRole("table", { name: "Charges" })).toHaveAttribute("role", "table")
		const row = screen.getByText("Travel").closest("tr")
		expect(row).toHaveAttribute("role", "row")
		const cells = [...(row?.querySelectorAll("[role=cell]") ?? [])]
		expect(cells.map((c) => c.textContent)).toEqual([
			"NNorthline Rail",
			"Category: Travel",
			"Date: 2026-10-12",
			"Amount: 64",
			"Actions for Northline Rail",
		])
	})

	it("sorts from the Sort control, by a column whose header is not shown", async () => {
		const user = userEvent.setup()
		const onSortChange = vi.fn()
		renderWithProviders(
			<DataTable data={charges} columns={chargeColumns} stack defaultSort={{ key: "amount", direction: "desc" }} onSortChange={onSortChange} />,
		)
		const picker = screen.getByRole("button", { name: "Sorted by Amount, descending" })
		expect(merchants()).toEqual(["Northline Rail", "Paper & Co", "Alder Cafe"])

		await user.click(picker)
		expect(await screen.findByRole("group", { name: "Sort direction" })).toBeInTheDocument()
		await user.click(screen.getByRole("menuitemradio", { name: "Sort ascending" }))
		expect(merchants()).toEqual(["Alder Cafe", "Paper & Co", "Northline Rail"])
		expect(picker).toHaveAccessibleName("Sorted by Amount, ascending")

		await user.click(picker)
		await user.click(await screen.findByRole("menuitemradio", { name: "Merchant" }))
		expect(onSortChange).toHaveBeenLastCalledWith({ key: "merchant", direction: "asc" })
		expect(merchants()).toEqual(["Alder Cafe", "Northline Rail", "Paper & Co"])

		await user.click(picker)
		await user.click(await screen.findByRole("menuitemradio", { name: "Default order" }))
		expect(onSortChange).toHaveBeenLastCalledWith(null)
		expect(picker).toHaveAccessibleName("Sort by")
		expect(merchants()).toEqual(["Northline Rail", "Alder Cafe", "Paper & Co"])
	})

	it("keeps selection, select-all, row click and row actions", async () => {
		const user = userEvent.setup()
		const onRowClick = vi.fn()
		function Selectable() {
			const [keys, setKeys] = useState<Set<string | number>>(new Set())
			return (
				<>
					<DataTable
						data={charges}
						columns={chargeColumns}
						rowKey={(c) => c.id}
						stack
						selectedKeys={keys}
						onSelectedKeysChange={setKeys}
						rowSelectionLabel={(c) => `Select ${c.merchant}`}
						onRowClick={onRowClick}
					/>
					<output>{[...keys].sort().join(",")}</output>
				</>
			)
		}
		renderWithProviders(<Selectable />)
		await user.click(screen.getByRole("checkbox", { name: "Select Alder Cafe" }))
		expect(screen.getByRole("status")).toHaveTextContent("c2")
		// One in the header and one above the list; CSS shows one at a time.
		const all = screen.getAllByRole("checkbox", { name: "Select all 3 shown" })
		expect(all).toHaveLength(2)
		await user.click(all[0])
		expect(screen.getByRole("status")).toHaveTextContent("c1,c2,c3")
		await user.click(screen.getByRole("button", { name: "Actions for Alder Cafe" }))
		expect(onRowClick).not.toHaveBeenCalled()
		await user.click(screen.getByText("Travel"))
		expect(onRowClick).toHaveBeenCalledExactlyOnceWith(charges[0])
	})

	it("heads each group with its label and summary, sticky while stacked", () => {
		renderWithProviders(
			<DataTable
				data={charges}
				columns={chargeColumns}
				stack
				groupBy={(c) => c.day}
				collapsible={false}
				groupCount={false}
				groupLabel={(day) => `Day ${day.slice(-2)}`}
				groupSummary={(_, rows) => rows.reduce((sum, c) => sum + c.amount, 0)}
			/>,
		)
		const heads = screen.getAllByRole("rowheader")
		expect(heads.map((h) => h.textContent)).toEqual(["Day 1273", "Day 1131"])
		for (const head of heads) {
			expect(head).toHaveAttribute("scope", "rowgroup")
			expect(head.closest("tr")).toHaveClass("table-stacked:sticky")
		}
	})
})

describe("DataTable sort words", () => {
	it("takes the caller's words", async () => {
		renderWithProviders(
			<DataTable
				data={data}
				columns={columns}
				stack
				defaultSort={{ key: "age", direction: "desc" }}
				sortByLabel="Sortieren nach"
				sortedByLabel="Sortiert nach"
				unsortedLabel="Standard"
				sortAscendingLabel="Aufsteigend sortieren"
				sortDescendingLabel="Absteigend sortieren"
				sortDirectionLabel="Richtung"
				ascendingLabel="aufsteigend"
				descendingLabel="absteigend"
			/>,
		)
		const picker = screen.getByRole("button", { name: "Sortiert nach Age, absteigend" })
		await userEvent.click(picker)
		expect(await screen.findByRole("group", { name: "Sortieren nach" })).toBeInTheDocument()
		expect(screen.getByRole("group", { name: "Richtung" })).toBeInTheDocument()
		await userEvent.click(screen.getByRole("menuitemradio", { name: "Aufsteigend sortieren" }))
		expect(picker).toHaveAccessibleName("Sortiert nach Age, aufsteigend")
		await userEvent.click(picker)
		await userEvent.click(await screen.findByRole("menuitemradio", { name: "Standard" }))
		expect(picker).toHaveAccessibleName("Sortieren nach")
	})
})

describe("DataTable row click", () => {
	it("still answers when the whole table sits in something interactive", async () => {
		const onRowClick = vi.fn()
		renderWithProviders(
			<div role="tab" tabIndex={0}>
				<DataTable data={data} columns={columns} onRowClick={onRowClick} />
			</div>,
		)
		await userEvent.click(screen.getByText("Bob"))
		expect(onRowClick).toHaveBeenCalledOnce()
	})
})

describe("DataTable bleed", () => {
	it("hangs the frame outside by the edge inset and stops every rule at the text", () => {
		const { container, rerender } = renderWithProviders(<DataTable data={data} columns={columns} caption="People" />)
		const frame = () => container.querySelector("[data-slot=table-frame]")
		expect(frame()).not.toHaveAttribute("data-bleed")
		expect(container.querySelector("tbody tr")).toHaveClass("border-b")

		rerender(<DataTable data={data} columns={columns} caption="People" bleed />)
		expect(frame()).toHaveAttribute("data-bleed")
		expect(frame()?.className).toContain("mx-[calc(-1*var(--table-edge-px,--spacing(3)))]")
		// No row border, which could not be inset: each cell draws its part of the rule.
		expect(container.querySelector("tbody tr")).not.toHaveClass("border-b")
		expect(container.querySelector("thead")?.className).not.toContain("border-b")
		for (const cell of container.querySelectorAll("th, td")) {
			expect(cell).toHaveClass("after:bg-border", "first:after:start-[var(--table-edge-px,--spacing(3))]", "last:after:end-[var(--table-edge-px,--spacing(3))]")
		}
		expect(container.querySelector("caption")).toHaveClass("mx-[var(--table-edge-px,--spacing(3))]")
	})

	it("draws a stacked row's rule on the row, and sets the Sort control on the edge", () => {
		const { container } = renderWithProviders(<DataTable data={data} columns={columns} bleed stack />)
		expect(container.querySelector("tbody tr")?.className).toContain("table-stacked:not-last:bg-[length:calc(100%-2*var(--table-edge-px,--spacing(3)))_1px]")
		expect(container.querySelector("tbody td")).toHaveClass("table-stacked:after:hidden", "table-stacked:static")
		expect(screen.getByRole("button", { name: "Sort by" }).parentElement?.className).not.toContain("px-")
	})
})

describe("DataTable leading", () => {
	it("starts the mark on the header's text edge, whatever its size", () => {
		renderWithProviders(<DataTable data={data} columns={[{ ...columns[0], leading: (r) => <i data-testid={r.name} /> }]} />)
		expect(screen.getByTestId("Bob").parentElement).toHaveClass("start-0", "justify-start")
	})
})

describe("DataTable empty values", () => {
	type Company = { name: string; owner?: string | null; deals: number | null }
	const companies: Company[] = [
		{ name: "Alder", owner: null, deals: 0 },
		{ name: "Birch", owner: "Ida", deals: null },
	]
	const cells = (name: string) => [...(screen.getByText(name).closest("tr")?.querySelectorAll("td") ?? [])]

	it("shows the column's `empty` in a table, and nothing without it", () => {
		renderWithProviders(
			<DataTable data={companies} columns={[{ key: "name", header: "Name" }, { key: "owner", header: "Owner", empty: "–" }, { key: "deals", header: "Deals" }]} />,
		)
		expect(cells("Alder").map((c) => c.textContent)).toEqual(["Alder", "–", "0"])
		expect(cells("Birch").map((c) => c.textContent)).toEqual(["Birch", "Ida", ""])
	})

	it("leaves an empty value's line out of a stacked row, and keeps zero and any content", () => {
		renderWithProviders(
			<DataTable
				stack
				data={companies}
				columns={[{ key: "name", header: "Name" }, { key: "owner", header: "Owner", empty: "–", cell: (c) => c.owner && <b>{c.owner}</b> }, { key: "deals", header: "Deals" }]}
			/>,
		)
		const omitted = (name: string) => cells(name).map((c) => c.classList.contains("table-stacked:hidden"))
		expect(omitted("Alder")).toEqual([false, true, false])
		expect(omitted("Birch")).toEqual([false, false, true])
	})

	it("never omits the title", () => {
		renderWithProviders(<DataTable stack data={[{ name: "" }]} columns={[{ key: "name", header: "Name", empty: "Untitled" }]} />)
		expect(cells("Untitled")[0]).not.toHaveClass("table-stacked:hidden")
	})
})

describe("DataTable groupSummaryColumn", () => {
	const deals = [
		{ name: "Alpha", value: 3, stage: "open" },
		{ name: "Beta", value: 4, stage: "open" },
	]
	const dealColumns: DataTableColumn<(typeof deals)[number]>[] = [
		{ key: "name", header: "Name" },
		{ key: "value", header: "Value", align: "end" },
		{ key: "menu", header: "Actions", align: "end", cell: () => "…" },
	]
	const total = (_: string, rows: typeof deals) => rows.reduce((sum, d) => sum + d.value, 0)
	/** Each cell of the group's header row: how many columns it spans, and what it says. */
	const head = () => {
		const row = screen.getByRole("rowheader").closest("tr") as HTMLTableRowElement
		return [...row.cells].map((c) => [c.colSpan, c.textContent])
	}
	const base = { data: deals, columns: dealColumns, groupBy: (d: (typeof deals)[number]) => d.stage, groupSummary: total, groupCount: false, collapsible: false }

	it("ends at the row's edge until a column is named", () => {
		renderWithProviders(<DataTable {...base} />)
		expect(head()).toEqual([[3, "open7"]])
	})

	it("sits in the named column, counting the checkbox column, with that column's alignment", () => {
		const { rerender } = renderWithProviders(<DataTable {...base} groupSummaryColumn="value" />)
		expect(head()).toEqual([[1, "open"], [1, "7"], [1, ""]])
		expect(document.querySelector("[data-slot=group-summary]")).toHaveClass("text-end")
		rerender(<DataTable {...base} groupSummaryColumn="value" onSelectedKeysChange={() => {}} groups={[{ key: "open", action: <button type="button">Add</button> }]} />)
		expect(head()).toEqual([[2, "open"], [1, "7"], [1, "Add"]])
	})

	it("keeps the group's action beside its name when the summary's column is the last", () => {
		renderWithProviders(<DataTable {...base} columns={dealColumns.slice(0, 2)} groupSummaryColumn="value" groups={[{ key: "open", action: <button type="button">Add</button> }]} />)
		expect(head()).toEqual([[1, "openAdd"], [1, "7"]])
	})

	it("falls back to the row's edge for the first column or an unknown one", () => {
		const { rerender } = renderWithProviders(<DataTable {...base} groupSummaryColumn="name" />)
		expect(head()).toEqual([[3, "open7"]])
		rerender(<DataTable {...base} groupSummaryColumn="gone" />)
		expect(head()).toEqual([[3, "open7"]])
	})
})

describe("DataTable rowAlign", () => {
	it("puts the cells' first lines on one baseline when asked, and centres them by default", () => {
		const { container, rerender } = renderWithProviders(<DataTable data={data} columns={columns} />)
		expect(container.querySelector("td")).toHaveClass("align-middle")
		rerender(<DataTable data={data} columns={columns} rowAlign="baseline" />)
		for (const td of container.querySelectorAll("td")) {
			expect(td).toHaveClass("align-baseline")
			expect(td).not.toHaveClass("align-middle")
		}
	})
})
