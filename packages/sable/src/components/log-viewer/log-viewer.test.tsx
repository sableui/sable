import { axe } from "jest-axe"
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, fireEvent, renderWithProviders, screen } from "../../test/render"
import { type LogLine, LogViewer } from "./log-viewer"

/*
 * jsdom lays nothing out, so scroll positions here are stubbed. Where the log
 * opens, how a window of rows holds its place and the phone layout are checked
 * in a browser on the docs page.
 */

const BUILD: LogLine[] = [
	{ time: "0.0s", text: "Cloning repository" },
	{ time: "1.2s", text: "deprecated whatwg-encoding", level: "warning" },
	{ time: "47.4s", text: "MAP_TILES_KEY is required", level: "error" },
]
const many = (n: number): LogLine[] => Array.from({ length: n }, (_, i) => ({ text: `line number ${i + 1}` }))
const rows = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("[data-line]")]

function mockClipboard() {
	const writeText = vi.fn().mockResolvedValue(undefined)
	Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true, writable: true })
	return writeText
}

/** Give the region a scroll geometry. */
function geometry(region: HTMLElement, scrollHeight: number, clientHeight: number) {
	Object.defineProperty(region, "scrollHeight", { value: scrollHeight, configurable: true })
	Object.defineProperty(region, "clientHeight", { value: clientHeight, configurable: true })
}

afterEach(() => {
	vi.restoreAllMocks()
})

describe("LogViewer", () => {
	it("is a focusable, labelled log that is not read out as it streams", async () => {
		const { container } = renderWithProviders(<LogViewer label="Build log" lines={BUILD} searchable />)
		const log = screen.getByRole("log", { name: "Build log" })
		expect(log).toHaveAttribute("tabindex", "0")
		expect(log).toHaveAttribute("aria-live", "off")
		// Machine output keeps its direction inside a right-to-left page.
		expect(log).toHaveAttribute("dir", "ltr")
		expect((await axe(container)).violations).toEqual([])
	})

	it("names a level in words and puts only an error on a band", () => {
		const { container } = renderWithProviders(<LogViewer label="Build log" lines={BUILD} />)
		const [info, warning, error] = rows(container)
		expect(info).not.toHaveTextContent(/warning|error/i)
		expect(warning).toHaveTextContent("Warning")
		expect(warning.className).not.toContain("bg-destructive")
		expect(error).toHaveTextContent("Error")
		expect(error).toHaveClass("bg-destructive/8", "px-3")
		expect(screen.getByText("3 lines, 1 error")).toBeInTheDocument()
	})

	it("filters, keeps each line's own number, and says when nothing matches", () => {
		const { container } = renderWithProviders(<LogViewer label="Build log" lines={BUILD} searchable />)
		const field = screen.getByRole("searchbox", { name: "Search log" })
		fireEvent.change(field, { target: { value: "map_tiles" } })
		expect(rows(container)).toHaveLength(1)
		expect(rows(container)[0]).toHaveTextContent(/^3/)
		expect(screen.getByText("1 of 3 lines")).toBeInTheDocument()
		fireEvent.change(field, { target: { value: "zzz" } })
		expect(screen.getByText("No line contains “zzz”.")).toBeInTheDocument()
	})

	it("steps through matches in highlight mode without hiding lines", () => {
		const { container } = renderWithProviders(<LogViewer label="Log" lines={many(12)} searchable searchBehavior="highlight" />)
		const field = screen.getByRole("searchbox", { name: "Search log" })
		fireEvent.change(field, { target: { value: "number 1" } })
		expect(rows(container)).toHaveLength(12)
		expect(screen.getByText("1 of 4 matches")).toBeInTheDocument()
		fireEvent.keyDown(field, { key: "Enter" })
		expect(screen.getByText("2 of 4 matches")).toBeInTheDocument()
		fireEvent.keyDown(field, { key: "Enter", shiftKey: true })
		fireEvent.keyDown(field, { key: "Enter", shiftKey: true })
		expect(screen.getByText("4 of 4 matches")).toBeInTheDocument()
	})

	it("takes a controlled query without showing a field", () => {
		const { container } = renderWithProviders(<LogViewer label="Log" lines={BUILD} query="cloning" />)
		expect(screen.queryByRole("searchbox")).toBeNull()
		expect(rows(container)).toHaveLength(1)
	})

	it("follows, lets go when the reader scrolls up, and resumes on request", () => {
		const onFollowChange = vi.fn()
		const { rerender } = renderWithProviders(<LogViewer label="Log" lines={many(40)} follow onFollowChange={onFollowChange} />)
		const log = screen.getByRole("log")
		geometry(log, 1000, 200)
		rerender(<LogViewer label="Log" lines={many(41)} follow onFollowChange={onFollowChange} />)
		expect(log.scrollTop).toBe(1000)
		expect(screen.queryByRole("button", { name: "Jump to latest" })).toBeNull()

		log.scrollTop = 300
		fireEvent.scroll(log)
		expect(onFollowChange).toHaveBeenLastCalledWith(false)
		rerender(<LogViewer label="Log" lines={many(42)} follow onFollowChange={onFollowChange} />)
		expect(log.scrollTop).toBe(300)

		fireEvent.click(screen.getByRole("button", { name: "Jump to latest" }))
		expect(log.scrollTop).toBe(1000)
		expect(log).toHaveFocus()
		expect(onFollowChange).toHaveBeenLastCalledWith(true)
	})

	it("renders a short log whole and a long one in part", () => {
		const { container, rerender } = renderWithProviders(<LogViewer label="Log" lines={many(500)} />)
		expect(rows(container)).toHaveLength(500)
		rerender(<LogViewer label="Log" lines={many(20_000)} />)
		expect(rows(container).length).toBeLessThanOrEqual(400)
		rerender(<LogViewer label="Log" lines={many(20_000)} follow />)
		expect(rows(container).at(-1)).toHaveTextContent("line number 20000")
	})

	it("renders the block that holds the first error of a long log", () => {
		const lines = many(5000)
		lines[3210] = { text: "it broke", level: "error" }
		renderWithProviders(<LogViewer label="Log" lines={lines} />)
		expect(screen.getByText("it broke")).toBeInTheDocument()
	})

	it("draws every line once when numbers and ids repeat, and keeps it as lines arrive", () => {
		const error = vi.spyOn(console, "error").mockImplementation(() => {})
		// Two steps that each count from 1, a line with no number, and an id that reads as one.
		const lines: LogLine[] = [
			{ text: "install", number: 1 },
			{ text: "resolve", number: 2 },
			{ text: "build", number: 1 },
			{ text: "note" },
			{ text: "bundle", number: 4 },
			{ text: "upload", id: "2" },
		]
		const { container, rerender } = renderWithProviders(<LogViewer label="Log" lines={lines} />)
		const before = rows(container)
		expect(new Set(before.map((row) => row.dataset.line)).size).toBe(lines.length)
		rerender(<LogViewer label="Log" lines={[...lines, { text: "done", number: 1 }]} />)
		const after = rows(container)
		expect(after).toHaveLength(7)
		expect(after.slice(0, 6)).toEqual(before)
		expect(error).not.toHaveBeenCalled()
	})

	it("keeps a line's row when older numbered lines are dropped", () => {
		const numbered = many(5).map((line, i) => ({ ...line, number: i + 1 }))
		const { container, rerender } = renderWithProviders(<LogViewer label="Log" lines={numbered} />)
		const third = rows(container)[2]
		rerender(<LogViewer label="Log" lines={numbered.slice(2)} />)
		expect(rows(container)[0]).toBe(third)
	})

	it("copies the log as text, or only the lines a filter left", async () => {
		const writeText = mockClipboard()
		renderWithProviders(<LogViewer label="Log" lines={BUILD} searchable />)
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "Copy log" }))
		})
		expect(writeText).toHaveBeenCalledWith("0.0s Cloning repository\n1.2s Warning deprecated whatwg-encoding\n47.4s Error MAP_TILES_KEY is required")
		fireEvent.change(screen.getByRole("searchbox"), { target: { value: "cloning" } })
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "Copy matching lines" }))
		})
		expect(writeText).toHaveBeenLastCalledWith("0.0s Cloning repository")
	})

	it("offers one line's copy at a time, moved by the arrow keys", async () => {
		const writeText = mockClipboard()
		renderWithProviders(<LogViewer label="Log" lines={BUILD} />)
		expect(screen.queryByRole("button", { name: /Copy line/ })).toBeNull()
		act(() => screen.getByRole("log").focus())
		const first = screen.getByRole("button", { name: "Copy line 1" })
		act(() => first.focus())
		fireEvent.keyDown(first, { key: "ArrowDown" })
		const second = screen.getByRole("button", { name: "Copy line 2" })
		expect(second).toHaveFocus()
		expect(screen.getAllByRole("button", { name: /Copy line/ })).toHaveLength(1)
		await act(async () => {
			fireEvent.click(second)
		})
		expect(writeText).toHaveBeenCalledWith("deprecated whatwg-encoding")
	})

	it("replaces every word it supplies", () => {
		renderWithProviders(
			<LogViewer
				label="Journal"
				lines={BUILD}
				follow
				searchable
				warningLabel="Attention"
				errorLabel="Erreur"
				searchLabel="Chercher"
				copyLabel="Copier"
				countLabel={(lines, errors) => `${lines} lignes, ${errors} erreur`}
			/>,
		)
		for (const text of ["Attention", "Erreur", "3 lignes, 1 erreur"]) expect(screen.getByText(text)).toBeInTheDocument()
		expect(screen.getByRole("searchbox", { name: "Chercher" })).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Copier" })).toBeInTheDocument()
	})
})
