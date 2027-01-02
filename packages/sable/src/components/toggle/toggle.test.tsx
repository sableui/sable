import userEvent from "@testing-library/user-event"
import { axe } from "jest-axe"
import type * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { renderWithProviders, screen } from "../../test/render"
import { Toggle, ToggleGroup } from "./toggle"

describe("ToggleGroup", () => {
	it("retains vertical orientation when explicitly used as a toolbar", async () => {
		const { container } = renderWithProviders(
			<ToggleGroup role="toolbar" aria-label="Formatting" orientation="vertical">
				<Toggle value="bold">Bold</Toggle>
			</ToggleGroup>,
		)
		expect(screen.getByRole("toolbar")).toHaveAttribute("aria-orientation", "vertical")
		expect((await axe(container)).violations).toEqual([])
	})
	it.each(["horizontal", "vertical"] as const)("keeps %s navigation without invalid group ARIA", async (orientation) => {
		const user = userEvent.setup()
		const { container } = renderWithProviders(
			<ToggleGroup aria-label="Category" orientation={orientation}>
				<Toggle value="lamp">Lamp</Toggle>
				<Toggle value="chair">Chair</Toggle>
			</ToggleGroup>,
		)
		expect((await axe(container)).violations).toEqual([])
		await user.tab()
		await user.keyboard(orientation === "vertical" ? "{ArrowDown}" : "{ArrowRight}")
		expect(screen.getByRole("button", { name: "Chair" })).toHaveFocus()
		await user.keyboard(" ")
		expect(screen.getByRole("button", { name: "Chair" })).toHaveAttribute("aria-pressed", "true")
	})
})

describe("Toggle", () => {
	it("spaces an icon from its label like Button", () => {
		renderWithProviders(<Toggle aria-label="Bold"><svg /> Bold</Toggle>)
		expect(screen.getByRole("button", { name: "Bold" })).toHaveClass("gap-(--control-gap)")
	})
})

describe("ToggleGroup segmented", () => {
	it("keeps an option chosen: pressing the chosen one does nothing", async () => {
		const onValueChange = vi.fn()
		renderWithProviders(
			<ToggleGroup appearance="segmented" defaultValue={["a"]} onValueChange={onValueChange}>
				<Toggle value="a">Day</Toggle>
				<Toggle value="b">Week</Toggle>
			</ToggleGroup>,
		)
		const day = screen.getByRole("button", { name: "Day" })
		await userEvent.click(day)
		expect(onValueChange).not.toHaveBeenCalled()
		expect(day).toHaveAttribute("aria-pressed", "true")
	})

	it("still lets a multi-select group empty", async () => {
		const onValueChange = vi.fn()
		renderWithProviders(
			<ToggleGroup appearance="segmented" multiple defaultValue={["a"]} onValueChange={onValueChange}>
				<Toggle value="a">Day</Toggle>
			</ToggleGroup>,
		)
		await userEvent.click(screen.getByRole("button", { name: "Day" }))
		expect(onValueChange.mock.calls[0][0]).toEqual([])
	})

	it("shares the width, and keeps labels on one line", () => {
		renderWithProviders(
			<ToggleGroup appearance="segmented" stretch aria-label="Range">
				<Toggle value="a">Last week</Toggle>
			</ToggleGroup>,
		)
		const group = screen.getByRole("group", { name: "Range" })
		expect(group).toHaveClass("flex", "w-full", "*:flex-1")
		expect(group).not.toHaveClass("w-fit")
		expect(screen.getByRole("button", { name: "Last week" })).toHaveClass("whitespace-nowrap")
	})
})

describe("ToggleGroup appearance", () => {
	it("draws the shared segmented track and fills the pressed option", () => {
		renderWithProviders(
			<ToggleGroup appearance="segmented" aria-label="View" defaultValue={["list"]}>
				<Toggle value="list">List</Toggle>
				<Toggle value="grid">Grid</Toggle>
			</ToggleGroup>,
		)
		const group = screen.getByRole("group", { name: "View" })
		expect(group).toHaveAttribute("data-appearance", "segmented")
		// Corners follow the theme's control shape (a capsule only by default).
		expect(group.className).toContain("rounded-button")
		const list = screen.getByRole("button", { name: "List" })
		expect(list).toHaveAttribute("aria-pressed", "true")
		expect(list.className).toContain("rounded-button [--button-corner:max(0px,var(--button-radius,9999px)-3px)]")
		expect(list.className).toContain("data-[pressed]:bg-accent")
	})

	it("draws tiles edge to edge from the card padding and keeps one chosen", async () => {
		const onValueChange = vi.fn()
		renderWithProviders(
			<ToggleGroup appearance="tiles" aria-label="Device" defaultValue={["desktop"]} onValueChange={onValueChange}>
				<Toggle value="desktop">Desktop</Toggle>
				<Toggle value="mobile">Mobile</Toggle>
			</ToggleGroup>,
		)
		const group = screen.getByRole("group", { name: "Device" })
		expect(group).toHaveAttribute("data-appearance", "tiles")
		const desktop = screen.getByRole("button", { name: "Desktop" })
		expect(desktop.className).toContain("px-(--card-p,--spacing(6))")
		expect(desktop.className).toContain("not-first:border-s")
		expect(desktop.className).not.toContain("rounded-sm")
		// Pressing the chosen tile does not leave the chart with nothing to plot.
		await userEvent.click(desktop)
		expect(onValueChange).not.toHaveBeenCalled()
		expect(desktop).toHaveAttribute("aria-pressed", "true")
	})

	it("keeps an unpressed toggle's hover off the pressed fill", () => {
		renderWithProviders(<Toggle aria-label="Pin">Pin</Toggle>)
		const button = screen.getByRole("button", { name: "Pin" })
		expect(button.className).not.toContain("hover:bg-accent")
		expect(button.className).toContain("sable-surface-interactive")
	})
})

describe("ToggleGroup segmented glide", () => {
	const gliders = (el: HTMLElement) => el.querySelectorAll("[data-highlight-glide]")

	it("draws ONE fill that follows the pressed option in single-select", () => {
		renderWithProviders(
			<ToggleGroup appearance="segmented" aria-label="Range" defaultValue={["week"]}>
				<Toggle value="day">Day</Toggle>
				<Toggle value="week">Week</Toggle>
				<Toggle value="month">Month</Toggle>
			</ToggleGroup>,
		)
		const group = screen.getByRole("group", { name: "Range" })
		expect(gliders(group)).toHaveLength(1)
		const glider = gliders(group)[0]
		expect(glider).toHaveClass("motion-glide", "bg-accent")
		expect(glider).toHaveAttribute("aria-hidden", "true")
		// Mounted, it marks the track so the options' own fill steps aside.
		expect(group).toHaveAttribute("data-glide")
		expect(group.className).toContain("[&[data-glide]>[data-pressed]]:bg-transparent")
		expect(glider).toHaveStyle({ opacity: "1" })
	})

	it("hides the fill when nothing is pressed", () => {
		renderWithProviders(
			<ToggleGroup appearance="segmented" aria-label="Range">
				<Toggle value="day">Day</Toggle>
				<Toggle value="week">Week</Toggle>
			</ToggleGroup>,
		)
		const group = screen.getByRole("group", { name: "Range" })
		expect(screen.getByRole("button", { name: "Day" })).toHaveAttribute("aria-pressed", "false")
		expect(gliders(group)[0]).toHaveStyle({ opacity: "0" })
	})

	it("keeps a fill per option in multi-select, where there is no one place to glide to", () => {
		renderWithProviders(
			<ToggleGroup appearance="segmented" multiple aria-label="Format" defaultValue={["bold"]}>
				<Toggle value="bold">Bold</Toggle>
				<Toggle value="italic">Italic</Toggle>
			</ToggleGroup>,
		)
		const group = screen.getByRole("group", { name: "Format" })
		expect(gliders(group)).toHaveLength(0)
		expect(group).not.toHaveAttribute("data-glide")
		expect(screen.getByRole("button", { name: "Bold" }).className).toContain("data-[pressed]:bg-accent")
	})

	it("does not glide the default appearance", () => {
		renderWithProviders(
			<ToggleGroup aria-label="View" defaultValue={["list"]}>
				<Toggle value="list">List</Toggle>
			</ToggleGroup>,
		)
		expect(gliders(screen.getByRole("group", { name: "View" }))).toHaveLength(0)
	})

	it("turns motion down on its own root with the motion prop", () => {
		const { rerender } = renderWithProviders(
			<ToggleGroup appearance="segmented" aria-label="Range" defaultValue={["day"]}>
				<Toggle value="day">Day</Toggle>
			</ToggleGroup>,
		)
		const group = () => screen.getByRole("group", { name: "Range" })
		expect(group()).not.toHaveAttribute("data-motion")
		rerender(
			<ToggleGroup appearance="segmented" motion="subtle" aria-label="Range" defaultValue={["day"]}>
				<Toggle value="day">Day</Toggle>
			</ToggleGroup>,
		)
		expect(group()).toHaveAttribute("data-motion", "subtle")
	})
})

describe("ToggleGroup size", () => {
	it("gives a segmented group at md the height of the controls beside it", () => {
		const { getByRole } = renderWithProviders(
			<ToggleGroup appearance="segmented" size="md" defaultValue={["a"]} aria-label="View">
				<Toggle value="a">List</Toggle>
				<Toggle value="b">Board</Toggle>
			</ToggleGroup>,
		)
		expect(getByRole("button", { name: "List" }).className).toContain("[--pill-height:calc(var(--control-md)-6px)]")
		expect(getByRole("button", { name: "List" }).className).not.toContain(" h-7")
	})

	it("keeps the small size by default, and lets a lone Toggle take md", () => {
		const { getByRole } = renderWithProviders(
			<>
				<Toggle aria-label="Bold">B</Toggle>
				<Toggle aria-label="Mute" size="md">M</Toggle>
			</>,
		)
		expect(getByRole("button", { name: "Bold" }).className).toContain("h-(--control-sm)")
		expect(getByRole("button", { name: "Mute" }).className).toContain("h-(--control-md)")
	})
})

describe("an empty value", () => {
	it("is a value: it shows as chosen, can be chosen, and is reported as an empty string", async () => {
		const onValueChange = vi.fn()
		renderWithProviders(
			<ToggleGroup appearance="segmented" defaultValue={[""]} onValueChange={onValueChange}>
				<Toggle value="">All</Toggle>
				<Toggle value="cars">Cars</Toggle>
			</ToggleGroup>,
		)
		const all = screen.getByRole("button", { name: "All" })
		expect(all).toHaveAttribute("aria-pressed", "true")
		await userEvent.click(screen.getByRole("button", { name: "Cars" }))
		expect(onValueChange.mock.lastCall?.[0]).toEqual(["cars"])
		await userEvent.click(all)
		expect(onValueChange.mock.lastCall?.[0]).toEqual([""])
		expect(all).toHaveAttribute("aria-pressed", "true")
	})
})

describe("ToggleGroup list", () => {
	// jsdom answers false to :focus-visible for an element that arrow keys have
	// just focused; a browser answers true.
	const matches = Element.prototype.matches
	beforeEach(() => {
		vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
			return selector === ":focus-visible" ? this === document.activeElement : matches.call(this, selector)
		})
	})
	afterEach(() => vi.restoreAllMocks())

	const List = (props: Partial<React.ComponentProps<typeof ToggleGroup>>) => (
		<ToggleGroup appearance="list" aria-label="Paint" defaultValue={["white"]} {...props}>
			<Toggle value="white" trailing="12">White</Toggle>
			<Toggle value="blue" trailing="4">Blue</Toggle>
			<Toggle value="red" trailing="9" disabled>Red</Toggle>
		</ToggleGroup>
	)

	it("reads the count as part of the name, moves with Down, keeps one chosen", async () => {
		const user = userEvent.setup()
		const { container } = renderWithProviders(<List />)
		const white = screen.getByRole("button", { name: "White 12" })
		await user.tab()
		expect(white).toHaveFocus()
		await user.keyboard("{ArrowDown}")
		expect(screen.getByRole("button", { name: "Blue 4" })).toHaveFocus()
		await user.click(white)
		expect(white).toHaveAttribute("aria-pressed", "true")
		expect((await axe(container)).violations).toEqual([])
	})

	it("lets a multi-select list empty", async () => {
		const onValueChange = vi.fn()
		renderWithProviders(<List multiple onValueChange={onValueChange} />)
		await userEvent.click(screen.getByRole("button", { name: "White 12" }))
		expect(onValueChange.mock.lastCall?.[0]).toEqual([])
	})

	it("reports the highlighted option from the pointer and the keyboard, and null on leaving", async () => {
		const user = userEvent.setup()
		const onHighlightChange = vi.fn()
		const onValueChange = vi.fn()
		renderWithProviders(<><List onHighlightChange={onHighlightChange} onValueChange={onValueChange} /><button type="button">After</button></>)
		await user.hover(screen.getByRole("button", { name: "Blue 4" }))
		expect(onHighlightChange.mock.calls).toEqual([["blue"]])
		await user.hover(screen.getByRole("button", { name: "After" }))
		expect(onHighlightChange.mock.lastCall).toEqual([null])
		await user.tab()
		await user.keyboard("{ArrowDown}")
		expect(onHighlightChange.mock.lastCall).toEqual(["blue"])
		expect(onValueChange).not.toHaveBeenCalled()
		await user.keyboard("{Enter}")
		expect(onValueChange.mock.lastCall?.[0]).toEqual(["blue"])
		await user.tab()
		expect(onHighlightChange.mock.lastCall).toEqual([null])
	})

	it("takes Escape only to end a preview, so a dialog around it closes on the next one", async () => {
		const user = userEvent.setup()
		const onHighlightChange = vi.fn()
		const outer = vi.fn()
		renderWithProviders(
			<div onKeyDown={(event) => event.key === "Escape" && outer()}><List onHighlightChange={onHighlightChange} /></div>,
		)
		await user.tab()
		await user.keyboard("{Escape}")
		expect(outer).toHaveBeenCalledTimes(1)
		await user.keyboard("{ArrowDown}{Escape}")
		expect(onHighlightChange.mock.lastCall).toEqual([null])
		expect(outer).toHaveBeenCalledTimes(1)
		await user.keyboard("{Escape}")
		expect(outer).toHaveBeenCalledTimes(2)
	})
})

describe("forced colors", () => {
	it("show the pressed option in every appearance", () => {
		renderWithProviders(
			<>
				<Toggle>Lone</Toggle>
				<ToggleGroup appearance="segmented" aria-label="View"><Toggle value="a">A</Toggle></ToggleGroup>
				<ToggleGroup appearance="tiles" aria-label="Kind"><Toggle value="b">B</Toggle></ToggleGroup>
			</>,
		)
		for (const name of ["Lone", "A", "B"]) expect(screen.getByRole("button", { name })).toHaveClass("forced-colors:data-[pressed]:bg-[SelectedItem]")
	})
})

describe("floating toggles", () => {
	it("put the material on the track, or on each loose toggle", () => {
		renderWithProviders(
			<>
				<ToggleGroup variant="floating" appearance="segmented" aria-label="View" defaultValue={["a"]}><Toggle value="a">A</Toggle></ToggleGroup>
				<Toggle variant="floating">Lone</Toggle>
			</>,
		)
		expect(screen.getByRole("group", { name: "View" })).toHaveClass("bg-floating", "border-floating-edge")
		expect(screen.getByRole("button", { name: "A" })).not.toHaveClass("bg-floating")
		expect(screen.getByRole("button", { name: "A" })).toHaveClass("data-[pressed]:bg-floating-selected")
		expect(screen.getByRole("button", { name: "Lone" })).toHaveClass("bg-floating")
	})
})
