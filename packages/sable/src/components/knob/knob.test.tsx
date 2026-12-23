import { axe } from "jest-axe"
import { describe, expect, it, vi } from "vitest"
import { fireEvent, renderWithProviders, screen } from "../../test/render"
import { Knob } from "./knob"

const dial = () => screen.getByRole("slider")
const now = () => Number(dial().getAttribute("aria-valuenow"))
const down = (clientX: number, clientY: number) => {
	dial().getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON() {} })
	fireEvent.pointerDown(dial(), { clientX, clientY, pointerId: 1, button: 0 })
}
const move = (clientX: number, clientY: number, init = {}) => fireEvent.pointerMove(window, { clientX, clientY, pointerId: 1, ...init })
const up = () => fireEvent.pointerUp(window, { pointerId: 1 })

describe("Knob", () => {
	it("speaks the formatted value, or the words given for it", () => {
		const { rerender } = renderWithProviders(<Knob label="Pan" defaultValue={-20} min={-100} formatValue={(v) => `L${-v}`} />)
		expect(screen.getByRole("slider", { name: "Pan" })).toHaveAttribute("aria-valuetext", "L20")
		rerender(<Knob label="Pan" defaultValue={-20} min={-100} formatValue={(v) => `L${-v}`} valueText={(v) => `${-v} percent left`} />)
		expect(dial()).toHaveAttribute("aria-valuetext", "20 percent left")
		expect(screen.getByText("L20")).toBeInTheDocument()
	})

	it("drags up to increase, from where it was, and commits once", () => {
		const commit = vi.fn()
		renderWithProviders(<Knob label="Gain" defaultValue={50} onValueCommitted={commit} />)
		down(10, 90)
		expect(now()).toBe(50)
		move(10, 70)
		expect(now()).toBe(60)
		move(10, 50, { shiftKey: true })
		expect(now()).toBe(61)
		up()
		expect(commit).toHaveBeenCalledExactlyOnceWith(61)
	})

	it("follows the dial round when the drag starts sideways on the rim", () => {
		renderWithProviders(<Knob label="Gain" max={270} defaultValue={100} />)
		down(50, 0)
		move(60, 1)
		move(100, 50)
		expect(now()).toBe(190)
	})

	it("drags sideways from the middle", () => {
		renderWithProviders(<Knob label="Gain" defaultValue={50} />)
		down(50, 50)
		move(70, 50)
		expect(now()).toBe(60)
	})

	it("draws its focus ring outside its marks", () => {
		const { rerender } = renderWithProviders(<Knob label="Gain" />)
		expect(dial()).toHaveClass("focus-visible:ring-offset-2")
		// The marks reach 8% of the diameter past the dial: 2.6, 3.8 and 5.8px.
		for (const [size, offset] of [["sm", 3], ["md", 4], ["lg", 6]] as const) {
			rerender(<Knob label="Gain" ticks={11} size={size} />)
			expect(dial()).toHaveClass(`focus-visible:ring-offset-${offset}`)
			expect(dial()).not.toHaveClass("focus-visible:ring-offset-2")
		}
	})

	it("resets on double-click and Delete", () => {
		const commit = vi.fn()
		renderWithProviders(<Knob label="Gain" defaultValue={50} onValueCommitted={commit} />)
		fireEvent.keyDown(dial(), { key: "Home" })
		fireEvent.doubleClick(dial())
		expect(now()).toBe(50)
		fireEvent.keyDown(dial(), { key: "End" })
		fireEvent.keyDown(dial(), { key: "Delete" })
		expect(now()).toBe(50)
		expect(commit.mock.calls.flat()).toEqual([0, 50, 100, 50])
	})

	it("turns with the wheel only while focused", () => {
		renderWithProviders(<Knob label="Gain" defaultValue={50} />)
		expect(fireEvent.wheel(dial(), { deltaY: -100 })).toBe(true)
		expect(now()).toBe(50)
		dial().focus()
		expect(fireEvent.wheel(dial(), { deltaY: -100 })).toBe(false)
		expect(now()).toBe(51)
		fireEvent.wheel(dial(), { deltaY: 10 })
		expect(now()).toBe(51)
		fireEvent.wheel(dial(), { deltaY: 30 })
		expect(now()).toBe(50)
	})

	it("fills from zero when bipolar, and draws nothing at zero", () => {
		const { container } = renderWithProviders(<Knob label="Gain" bipolar min={-24} max={8} />)
		expect(now()).toBe(0)
		expect(container.querySelector("[data-slot=knob-fill]")).toBeNull()
		fireEvent.keyDown(dial(), { key: "ArrowLeft" })
		expect(container.querySelector("[data-slot=knob-fill]")).not.toBeNull()
	})

	it("draws ticks, submits by name, and ignores input while disabled", () => {
		const { container } = renderWithProviders(<Knob label="Gain" ticks={11} name="gain" defaultValue={30} disabled />)
		expect(container.querySelectorAll("[data-slot=knob-tick]")).toHaveLength(11)
		expect(container.querySelector("input[name=gain]")).toHaveValue("30")
		fireEvent.keyDown(dial(), { key: "Delete" })
		down(50, 50)
		move(50, 0)
		expect(now()).toBe(30)
	})

	it("hands a drawn dial the angle and the behaviour", () => {
		renderWithProviders(
			<Knob label="Gain" defaultValue={50} render={({ angle, props }) => <div {...props} data-angle={angle} />} />,
		)
		expect(dial()).toHaveAttribute("data-angle", "0")
		fireEvent.keyDown(dial(), { key: "End" })
		expect(dial()).toHaveAttribute("data-angle", "135")
	})

	it("has no axe violations", async () => {
		const { container } = renderWithProviders(<Knob label="Gain" defaultValue={50} ticks={5} />)
		expect((await axe(container)).violations).toEqual([])
	})
})
