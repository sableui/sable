import { userEvent } from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { renderWithProviders, screen, waitFor, within } from "../../test/render"
import { FilterBar, type FilterBarFilter, type FilterBarValues } from "./index"

/*
 * jsdom applies no container queries, so the wide triggers and the narrow
 * Filters button and chips are all in the tree here. In a browser exactly one
 * of the two sets is displayed; that half is checked by class below.
 */

const FILTERS: FilterBarFilter[] = [
	{
		id: "type",
		label: "Type",
		anyLabel: "Any type",
		options: [
			{ value: "hotel", label: "Hotel" },
			{ value: "cabin", label: "Cabin" },
		],
	},
	{
		id: "status",
		label: "Status",
		multiple: true,
		options: [
			{ value: "open", label: "Open" },
			{ value: "paused", label: "Paused" },
		],
	},
]

const ROWS = [
	{ name: "Harbour House", type: "hotel", status: "open" },
	{ name: "Pine Cabin", type: "cabin", status: "open" },
	{ name: "Station Hotel", type: "hotel", status: "paused" },
]

function Stays({ initial = {}, onValues }: { initial?: FilterBarValues; onValues?: (v: FilterBarValues) => void }) {
	const [view, setView] = useState<"all" | "quiet">("all")
	const [query, setQuery] = useState("")
	const [values, setValues] = useState<FilterBarValues>(initial)
	const shown = ROWS.filter(
		(row) =>
			row.name.toLowerCase().includes(query.toLowerCase()) &&
			(!values.type || values.type.includes(row.type)) &&
			(!values.status || values.status.includes(row.status)),
	)
	return (
		<FilterBar
			aria-label="Stays"
			views={[
				{ value: "all", label: "All", count: 3 },
				{ value: "quiet", label: "Gone quiet" },
			]}
			view={view}
			onViewChange={setView}
			query={query}
			onQueryChange={setQuery}
			searchPlaceholder="Search stays"
			filters={FILTERS}
			values={values}
			onValuesChange={(next) => {
				onValues?.(next)
				setValues(next)
			}}
			results={`${shown.length} stays`}
			actions={<button type="button">Add</button>}
		/>
	)
}

describe("FilterBar views", () => {
	it("is one tab stop with arrow keys, and always keeps a view on", async () => {
		const user = userEvent.setup()
		const onViewChange = vi.fn()
		renderWithProviders(
			<FilterBar
				aria-label="Stays"
				views={[
					{ value: "all", label: "All", count: 3 },
					{ value: "quiet", label: "Gone quiet" },
				]}
				view="all"
				onViewChange={onViewChange}
			/>,
		)
		const group = screen.getByRole("group", { name: "Views" })
		const all = within(group).getByRole("button", { name: /^All/ })
		expect(all).toHaveAttribute("aria-pressed", "true")
		expect(all).toHaveTextContent("3")
		await user.tab()
		expect(all).toHaveFocus()
		await user.keyboard("{Enter}")
		expect(onViewChange).not.toHaveBeenCalled()
		await user.keyboard("{ArrowRight}")
		expect(within(group).getByRole("button", { name: "Gone quiet" })).toHaveFocus()
		await user.keyboard("{Enter}")
		expect(onViewChange).toHaveBeenCalledExactlyOnceWith("quiet")
	})
})

describe("FilterBar filters", () => {
	it("names an unset trigger and writes the value into a set one", async () => {
		const user = userEvent.setup()
		const onValues = vi.fn()
		renderWithProviders(<Stays onValues={onValues} />)
		const type = screen.getByRole("combobox", { name: "Type" })
		expect(type).toHaveTextContent("Any type")
		expect(type).not.toHaveAttribute("data-set")

		type.focus()
		await user.keyboard("{Enter}")
		await user.click(await screen.findByRole("option", { name: "Hotel" }))
		expect(onValues).toHaveBeenLastCalledWith({ type: ["hotel"] })
		expect(type).toHaveTextContent("Type: Hotel")
		expect(type).toHaveAttribute("data-set")
	})

	it("removes the key when a filter goes back to its any option", async () => {
		const user = userEvent.setup()
		const onValues = vi.fn()
		renderWithProviders(<Stays initial={{ type: ["hotel"] }} onValues={onValues} />)
		await user.click(screen.getByRole("combobox", { name: "Type" }))
		await user.click(await screen.findByRole("option", { name: "Any type" }))
		expect(onValues).toHaveBeenLastCalledWith({})
	})

	it("collects several values, and shows the first and how many more", async () => {
		const user = userEvent.setup()
		const onValues = vi.fn()
		renderWithProviders(<Stays initial={{ status: ["open"] }} onValues={onValues} />)
		const status = screen.getByRole("combobox", { name: "Status" })
		await user.click(status)
		await user.click(await screen.findByRole("option", { name: "Paused" }))
		expect(onValues).toHaveBeenLastCalledWith({ status: ["open", "paused"] })
		expect(status).toHaveTextContent("Status: Open +1")
	})

	it("sizes triggers to their content, not to the row", () => {
		renderWithProviders(<Stays />)
		const type = screen.getByRole("combobox", { name: "Type" })
		expect(type).toHaveClass("w-fit", "h-(--control-sm)")
		expect(type).not.toHaveClass("w-full")
	})

	it("shows a stored value that is no longer an option", () => {
		renderWithProviders(<Stays initial={{ type: ["igloo"] }} />)
		expect(screen.getByRole("combobox", { name: "Type" })).toHaveTextContent("Type: igloo")
	})
})

describe("FilterBar clear", () => {
	it("unsets every filter, keeps the search and moves focus to the filters", async () => {
		const user = userEvent.setup()
		const onValues = vi.fn()
		renderWithProviders(<Stays initial={{ type: ["hotel"], status: ["open"] }} onValues={onValues} />)
		await user.type(screen.getByRole("searchbox", { name: "Search stays" }), "house")
		await user.click(screen.getByRole("button", { name: "Clear filters" }))
		expect(onValues).toHaveBeenCalledExactlyOnceWith({})
		expect(screen.getByRole("searchbox")).toHaveValue("house")
		expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull()
		expect(screen.getByRole("button", { name: "Filters" })).toHaveFocus()
	})

	it("focuses the first trigger when the Filters button is not displayed", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Stays initial={{ type: ["hotel"] }} />)
		// What the container query does in a wide bar; an undisplayed element refuses focus.
		const filters = screen.getByRole("button", { name: /^Filters/ })
		vi.spyOn(filters, "focus").mockImplementation(() => {})
		await user.click(screen.getByRole("button", { name: "Clear filters" }))
		expect(screen.getByRole("combobox", { name: "Type" })).toHaveFocus()
	})
})

describe("FilterBar type", () => {
	it("sets triggers and search in the views' tier, and keeps the touch size for typing", () => {
		renderWithProviders(<Stays />)
		const search = screen.getByRole("searchbox")
		for (const el of [screen.getByRole("button", { name: /^All/ }), screen.getByRole("combobox", { name: "Type" }), search]) {
			expect(el).toHaveClass("text-label-md")
			expect(el).not.toHaveClass("text-body-md")
		}
		// 16px and up on a phone, or iOS zooms the page on focus.
		expect(search).toHaveClass("max-sm:pointer-coarse:text-body-lg")
	})
})

describe("FilterBar when narrow", () => {
	it("swaps the triggers for one button at the container's width, and keeps search", () => {
		renderWithProviders(<Stays initial={{ type: ["hotel"] }} />)
		expect(screen.getByRole("group", { name: "Stays" })).toHaveClass("@container/filter-bar")
		expect(screen.getByRole("button", { name: /^Filters/ })).toHaveClass("@xl/filter-bar:hidden")
		expect(screen.getByRole("combobox", { name: "Type" }).parentElement).toHaveClass("hidden", "@xl/filter-bar:contents")
		expect(screen.getByRole("searchbox").closest(".hidden")).toBeNull()
	})

	it("gives views that do not fit beside the actions their own line, when narrow only", () => {
		renderWithProviders(<Stays />)
		const views = screen.getByRole("group", { name: "Views" }).parentElement as HTMLElement
		const line = views.parentElement as HTMLElement
		expect(line).toHaveClass("flex-wrap", "@xl/filter-bar:flex-nowrap")
		expect(line).toContainElement(screen.getByRole("button", { name: "Add" }))
	})

	it("scrolls a view reached by the arrow keys into sight", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Stays />)
		const quiet = screen.getByRole("button", { name: "Gone quiet" })
		quiet.scrollIntoView = vi.fn()
		screen.getByRole("button", { name: /^All/ }).focus()
		await user.keyboard("{ArrowRight}")
		expect(quiet).toHaveFocus()
		expect(quiet.scrollIntoView).toHaveBeenCalled()
	})

	it("counts the set filters on the button and opens the same controls in a sheet", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Stays initial={{ status: ["open", "paused"] }} />)
		const button = screen.getByRole("button", { name: /^Filters/ })
		// Filters set, not options chosen.
		expect(button).toHaveTextContent("1")
		await user.click(button)

		const sheet = await screen.findByRole("dialog", { name: "Filters" })
		expect(within(sheet).getByRole("status")).toHaveTextContent("3 stays")
		expect(within(sheet).getByRole("combobox", { name: "Status" })).toHaveTextContent("Open, Paused")
		await user.click(within(sheet).getByRole("combobox", { name: "Type" }))
		await user.click(await screen.findByRole("option", { name: "Cabin" }))
		expect(within(sheet).getByRole("combobox", { name: "Type" })).toHaveTextContent("Cabin")
		expect(within(sheet).getByRole("status")).toHaveTextContent("1 stays")

		await user.click(within(sheet).getByRole("button", { name: "Clear filters" }))
		expect(within(sheet).getByRole("status")).toHaveTextContent("3 stays")
		await user.click(within(sheet).getByRole("button", { name: "Done" }))
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
		expect(screen.getByRole("button", { name: "Filters" })).toHaveFocus()
	})

	it("removes one filter from its chip and keeps focus in the bar", async () => {
		const user = userEvent.setup()
		const onValues = vi.fn()
		renderWithProviders(<Stays initial={{ type: ["hotel"], status: ["open"] }} onValues={onValues} />)
		await user.click(screen.getByRole("button", { name: "Remove Type: Hotel" }))
		expect(onValues).toHaveBeenLastCalledWith({ status: ["open"] })
		expect(screen.getByRole("button", { name: /^Filters/ })).toHaveFocus()
	})
})

describe("FilterBar custom filters", () => {
	const onValues = vi.fn()
	function Rates({ initial = {} }: { initial?: FilterBarValues }) {
		const [values, setValues] = useState<FilterBarValues>(initial)
		return (
			<FilterBar
				aria-label="Stays"
				filters={[
					...FILTERS,
					{
						id: "rate",
						label: "Rate",
						summarize: ([max]) => `Under $${max}`,
						render: ({ value, onValueChange }) => (
							<input
								aria-label="Highest rate"
								value={value[0] ?? ""}
								onChange={(e) => onValueChange(e.target.value ? [e.target.value] : [])}
							/>
						),
					},
				]}
				values={values}
				onValuesChange={(next) => {
					onValues(next)
					setValues(next)
				}}
			/>
		)
	}

	it("opens the control from the same trigger, and says its value there", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Rates />)
		const trigger = screen.getByRole("button", { name: "Rate" })
		expect(trigger).toHaveClass("w-fit", "h-(--control-sm)")
		expect(trigger).not.toHaveAttribute("data-set")
		await user.click(trigger)
		const popover = await screen.findByRole("dialog", { name: "Rate" })
		await user.type(within(popover).getByRole("textbox", { name: "Highest rate" }), "9")
		expect(onValues).toHaveBeenLastCalledWith({ rate: ["9"] })
		expect(trigger).toHaveTextContent("Rate: Under $9")
		expect(trigger).toHaveAttribute("data-set")
		await user.clear(within(popover).getByRole("textbox"))
		expect(onValues).toHaveBeenLastCalledWith({})
	})

	it("sits in the sheet under its name, and its chip removes it", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Rates initial={{ rate: ["200"] }} />)
		await user.click(screen.getByRole("button", { name: /^Filters/ }))
		const sheet = await screen.findByRole("dialog", { name: "Filters" })
		const group = within(sheet).getByRole("group", { name: "Rate" })
		expect(within(group).getByRole("textbox")).toHaveValue("200")
		await user.click(within(sheet).getByRole("button", { name: "Done" }))
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
		await user.click(screen.getByRole("button", { name: "Remove Rate: Under $200" }))
		expect(onValues).toHaveBeenLastCalledWith({})
	})
})

describe("FilterBar results", () => {
	it("announces a change in the same polite region", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Stays />)
		const status = screen.getByRole("status")
		expect(status).toHaveTextContent("3 stays")
		await user.type(screen.getByRole("searchbox"), "pine")
		// The same element, with new text: a region inserted with its words is not reliably read.
		expect(screen.getByRole("status")).toBe(status)
		expect(status).toHaveTextContent("1 stays")
	})
})

describe("FilterBar parts", () => {
	it("renders only what it is given", () => {
		renderWithProviders(<FilterBar aria-label="Stays" query="" onQueryChange={() => {}} />)
		expect(screen.getByRole("searchbox", { name: "Search" })).toBeInTheDocument()
		expect(screen.queryByRole("button")).toBeNull()
		expect(screen.queryByRole("combobox")).toBeNull()
		expect(screen.queryByRole("status")).toBeNull()
	})

	it("takes a replacement for every word it supplies", async () => {
		const user = userEvent.setup()
		renderWithProviders(
			<FilterBar
				aria-label="Séjours"
				views={[{ value: "all", label: "Tous" }]}
				view="all"
				filters={FILTERS}
				values={{ type: ["hotel"] }}
				viewsLabel="Vues"
				filtersLabel="Filtres"
				clearLabel="Effacer"
				doneLabel="Terminé"
				removeLabel={(filter) => `Retirer ${filter}`}
			/>,
		)
		expect(screen.getByRole("group", { name: "Vues" })).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Effacer" })).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Retirer Type: Hotel" })).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: /^Filtres/ }))
		expect(await screen.findByRole("button", { name: "Terminé" })).toBeInTheDocument()
	})
})
