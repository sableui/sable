import userEvent from "@testing-library/user-event"
import { axe } from "jest-axe"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { fireEvent, renderWithProviders, screen } from "../../test/render"
import { MenuItem } from "../menu"
import { OverflowMenu } from "../overflow-menu"
import { TrackList } from "./track-list"
import { TrackRow } from "./track-row"

const NAMES = ["Low tide", "Harbor lights", "Undertow", "Glasshouse"]

function Album({
	onPlay = () => {},
	selectable = false,
	current = "Harbor lights",
	names = NAMES,
}: { onPlay?: (name: string) => void; selectable?: boolean; current?: string; names?: string[] }) {
	const [selected, setSelected] = useState<Set<string>>(new Set())
	return (
		<TrackList label="Tracks" selectedKeys={selected} onSelectedKeysChange={selectable ? setSelected : undefined}>
			{names.map((name, index) => (
				<TrackRow
					key={name}
					id={name}
					number={index + 1}
					title={name}
					duration={200}
					current={name === current}
					playing
					onPlay={() => onPlay(name)}
					onSavedChange={() => {}}
					menu={
						<OverflowMenu label={`Actions for ${name}`}>
							<MenuItem>Add</MenuItem>
						</OverflowMenu>
					}
				/>
			))}
		</TrackList>
	)
}

const row = (name: string) => screen.getByRole("row", { name: new RegExp(name) })
const picked = () => screen.getAllByRole("row", { selected: true }).map((el) => el.dataset.trackRow)

describe("TrackList", () => {
	it("is a grid whose current row is marked and is the Tab stop", async () => {
		const { container } = renderWithProviders(<Album />)
		expect(screen.getByRole("grid", { name: "Tracks" })).toBeInTheDocument()
		expect(row("Harbor lights")).toHaveAttribute("aria-current", "true")
		expect(row("Harbor lights")).toHaveAttribute("tabindex", "0")
		expect(screen.getAllByRole("row").filter((el) => el.tabIndex === 0)).toHaveLength(1)
		expect(screen.getByRole("button", { name: "Pause Harbor lights" })).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Play Low tide" })).toBeInTheDocument()
		expect(row("Low tide")).toHaveTextContent("3:20")
		expect((await axe(container)).violations).toEqual([])
	})

	it("moves between rows and into a row's controls with the arrows", () => {
		renderWithProviders(<Album />)
		row("Harbor lights").focus()
		const press = (key: string) => fireEvent.keyDown(document.activeElement as Element, { key })
		press("ArrowDown")
		expect(row("Undertow")).toHaveFocus()
		expect(row("Undertow")).toHaveAttribute("tabindex", "0")
		press("End")
		expect(row("Glasshouse")).toHaveFocus()
		press("ArrowDown")
		expect(row("Glasshouse")).toHaveFocus()
		press("Home")
		expect(row("Low tide")).toHaveFocus()
		press("ArrowRight")
		expect(screen.getByRole("button", { name: "Play Low tide" })).toHaveFocus()
		press("ArrowRight")
		expect(screen.getByRole("button", { name: "Save Low tide" })).toHaveFocus()
		press("ArrowLeft")
		press("ArrowLeft")
		expect(row("Low tide")).toHaveFocus()
	})

	it("stays reachable when the row Tab was on is filtered away", () => {
		const { rerender } = renderWithProviders(<Album />)
		rerender(<Album names={["Undertow", "Glasshouse"]} />)
		expect(row("Undertow")).toHaveAttribute("tabindex", "0")
	})

	it("plays on Enter, Space and double-click, but not through a control", async () => {
		const onPlay = vi.fn()
		renderWithProviders(<Album onPlay={onPlay} />)
		row("Undertow").focus()
		await userEvent.keyboard("{Enter}")
		await userEvent.keyboard(" ")
		expect(onPlay.mock.calls).toEqual([["Undertow"], ["Undertow"]])
		await userEvent.click(row("Low tide"))
		expect(onPlay).toHaveBeenCalledTimes(2)
		await userEvent.dblClick(row("Low tide"))
		expect(onPlay).toHaveBeenLastCalledWith("Low tide")
		expect(onPlay).toHaveBeenCalledTimes(3)
		await userEvent.dblClick(screen.getByRole("button", { name: "Save Low tide" }))
		expect(onPlay).toHaveBeenCalledTimes(3)
	})

	it("acts once while Space is held, and never scrolls the page", () => {
		const onPlay = vi.fn()
		renderWithProviders(<Album onPlay={onPlay} />)
		// fireEvent answers false when the default was prevented.
		expect(fireEvent.keyDown(row("Undertow"), { key: " " })).toBe(false)
		expect(fireEvent.keyDown(row("Undertow"), { key: " ", repeat: true })).toBe(false)
		expect(onPlay).toHaveBeenCalledOnce()
	})

	it("plays on a tap", () => {
		const onPlay = vi.fn()
		renderWithProviders(<Album onPlay={onPlay} />)
		fireEvent.pointerDown(row("Low tide"), { pointerType: "touch" })
		fireEvent.click(row("Low tide"))
		expect(onPlay).toHaveBeenCalledWith("Low tide")
	})

	it("selects one, adds, takes a range, and toggles from the keyboard", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Album selectable />)
		await user.click(row("Low tide"))
		expect(picked()).toEqual(["Low tide"])
		await user.keyboard("{Shift>}")
		await user.click(row("Undertow"))
		await user.keyboard("{/Shift}")
		expect(picked()).toEqual(["Low tide", "Harbor lights", "Undertow"])
		await user.keyboard("{Control>}")
		await user.click(row("Harbor lights"))
		await user.keyboard("{/Control}")
		expect(picked()).toEqual(["Low tide", "Undertow"])
		await user.keyboard(" ")
		expect(picked()).toEqual(["Low tide", "Harbor lights", "Undertow"])
	})

	it("is a plain row outside a list", () => {
		const { container } = renderWithProviders(<TrackRow id="a" title="Low tide" current playing />)
		expect(screen.queryByRole("row")).toBeNull()
		expect(container.firstElementChild).toHaveAttribute("aria-current", "true")
		expect(container.firstElementChild).not.toHaveAttribute("tabindex")
	})
})
