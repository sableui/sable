import { describe, expect, it, vi } from "vitest"
import { fireEvent, renderWithProviders, screen } from "../test/render"
import { angularRange, linearRange, type RangeMap, shortestTurn, useRange, type UseRangeOptions } from "./use-range"

const box = <T extends Element>(el: T, width = 200, height = 100) => {
	el.getBoundingClientRect = () => ({ left: 0, top: 0, width, height, right: width, bottom: height, x: 0, y: 0, toJSON() {} })
	return el
}
const at = (clientX: number, clientY: number) => ({ clientX, clientY }) as PointerEvent
const press = { fraction: 0, previous: null }
const drag = (fraction: number) => ({ fraction, previous: { clientX: 0, clientY: 0 } })

function Range(props: Partial<UseRangeOptions>) {
	const { fraction, controlProps, dragging } = useRange({ label: "Level", ...props })
	return <div {...controlProps} data-fraction={fraction.toFixed(3)} data-live={dragging} />
}
const slider = () => screen.getByRole("slider", { name: "Level" })
const now = () => slider().getAttribute("aria-valuenow")

describe("linearRange", () => {
	it("maps width from the start edge, and height from the bottom", () => {
		const el = box(document.createElement("div"))
		document.body.append(el)
		expect(linearRange()(at(50, 0), el, press)).toBe(0.25)
		expect(linearRange("vertical")(at(0, 25), el, press)).toBe(0.75)
		el.style.direction = "rtl"
		expect(linearRange()(at(50, 0), el, press)).toBe(0.75)
		el.remove()
	})
	it("runs from the other end when inverted: from the top, or from the end edge", () => {
		const el = box(document.createElement("div"))
		document.body.append(el)
		expect(linearRange("vertical", { inverted: true })(at(0, 25), el, press)).toBe(0.25)
		expect(linearRange("horizontal", { inverted: true })(at(50, 0), el, press)).toBe(0.75)
		el.style.direction = "rtl"
		expect(linearRange("horizontal", { inverted: true })(at(50, 0), el, press)).toBe(0.25)
		el.remove()
	})
})

describe("angularRange", () => {
	const el = box(document.createElement("div"), 100, 100)
	it("maps the angle around the pivot, clockwise from the top", () => {
		const map = angularRange({ from: -90, to: 90 })
		expect(map(at(0, 50), el, press)).toBeCloseTo(0)
		expect(map(at(50, 0), el, press)).toBeCloseTo(0.5)
		expect(map(at(100, 50), el, press)).toBeCloseTo(1)
	})
	it("takes a pivot off the centre and a counter-clockwise sweep", () => {
		const map = angularRange({ from: 0, to: -90, pivot: { x: 1, y: 1 } })
		expect(map(at(100, 0), el, press)).toBeCloseTo(0)
		expect(map(at(0, 0), el, press)).toBeCloseTo(0.5)
		expect(map(at(0, 100), el, press)).toBeCloseTo(1)
	})
	it("sends a press outside the sweep to the nearer end", () => {
		const map = angularRange({ from: -135, to: 135 })
		expect(map(at(55, 100), el, press)).toBe(1)
		expect(map(at(45, 100), el, press)).toBe(0)
	})
	it("does not wrap from one end to the other during a drag", () => {
		const map = angularRange({ from: -135, to: 135 })
		expect(map(at(45, 100), el, drag(1))).toBeGreaterThanOrEqual(1)
		expect(map(at(55, 100), el, drag(0))).toBeLessThanOrEqual(0)
	})
	it("measures the short way round", () => {
		expect(shortestTurn(350)).toBe(-10)
		expect(shortestTurn(-190)).toBe(170)
	})
})

describe("useRange", () => {
	it("is a named slider with its range and spoken value", () => {
		renderWithProviders(<Range min={-10} max={10} defaultValue={5} valueText={(v) => `${v} dB`} />)
		expect(slider()).toHaveAttribute("aria-valuemin", "-10")
		expect(slider()).toHaveAttribute("aria-valuemax", "10")
		expect(slider()).toHaveAttribute("aria-valuetext", "5 dB")
		expect(slider()).toHaveAttribute("data-fraction", "0.750")
	})

	it("moves by the keyboard, changing and committing each press", () => {
		const live = vi.fn()
		const commit = vi.fn()
		renderWithProviders(<Range defaultValue={50} step={2} largeStep={20} onValueChange={live} onValueCommitted={commit} />)
		for (const [key, value, init] of [
			["ArrowRight", 52, {}],
			["ArrowUp", 54, {}],
			["ArrowLeft", 52, {}],
			["ArrowDown", 50, {}],
			["ArrowRight", 70, { shiftKey: true }],
			["PageUp", 90, {}],
			["PageUp", 100, {}],
			["PageDown", 80, {}],
			["Home", 0, {}],
			["End", 100, {}],
		] as const) {
			fireEvent.keyDown(slider(), { key, ...init })
			expect(live).toHaveBeenLastCalledWith(value, { source: "key" })
			expect(commit).toHaveBeenLastCalledWith(value)
		}
		live.mockClear()
		fireEvent.keyDown(slider(), { key: "End" })
		fireEvent.keyDown(slider(), { key: "ArrowLeft", metaKey: true })
		expect(live).not.toHaveBeenCalled()
	})

	it("keeps decimal steps clean", () => {
		renderWithProviders(<Range defaultValue={0.1} max={1} step={0.2} />)
		fireEvent.keyDown(slider(), { key: "ArrowRight" })
		expect(now()).toBe("0.3")
	})

	it("swaps Left and Right in a right-to-left page only for a horizontal track", () => {
		const { rerender } = renderWithProviders(<div style={{ direction: "rtl" }}><Range defaultValue={50} /></div>)
		fireEvent.keyDown(slider(), { key: "ArrowLeft" })
		expect(now()).toBe("51")
		rerender(<div style={{ direction: "rtl" }}><Range defaultValue={50} map={angularRange({ from: 0, to: 90 })} /></div>)
		fireEvent.keyDown(slider(), { key: "ArrowRight" })
		expect(now()).toBe("52")
	})

	it("changes live and commits once, on release, wherever the pointer is", () => {
		const live = vi.fn()
		const commit = vi.fn()
		renderWithProviders(<Range onValueChange={live} onValueCommitted={commit} />)
		box(slider())
		fireEvent.pointerDown(slider(), { clientX: 50, pointerId: 1, button: 0 })
		expect(now()).toBe("25")
		expect(slider()).toHaveAttribute("data-dragging")
		fireEvent.pointerMove(window, { clientX: 100, pointerId: 1 })
		fireEvent.pointerMove(window, { clientX: 10, pointerId: 2 })
		fireEvent.pointerMove(window, { clientX: 500, pointerId: 1 })
		expect(live.mock.calls.map(([v]) => v)).toEqual([25, 50, 100])
		expect(commit).not.toHaveBeenCalled()
		fireEvent.pointerUp(window, { pointerId: 1 })
		expect(commit).toHaveBeenCalledExactlyOnceWith(100)
		expect(slider()).not.toHaveAttribute("data-dragging")
		fireEvent.pointerMove(window, { clientX: 20, pointerId: 1 })
		expect(now()).toBe("100")
	})

	it("puts the value back when the browser takes the gesture for scrolling", () => {
		const commit = vi.fn()
		renderWithProviders(<Range defaultValue={10} onValueCommitted={commit} />)
		box(slider())
		fireEvent.pointerDown(slider(), { clientX: 100, pointerId: 1, button: 0 })
		fireEvent.pointerCancel(window, { pointerId: 1 })
		expect(now()).toBe("10")
		expect(commit).not.toHaveBeenCalled()
	})

	it("gives up a drag on Escape, and keeps the key from what is around it", () => {
		const commit = vi.fn()
		const live = vi.fn()
		const outside = vi.fn()
		document.addEventListener("keydown", outside)
		renderWithProviders(<Range defaultValue={10} onValueChange={live} onValueCommitted={commit} />)
		box(slider())
		fireEvent.pointerDown(slider(), { clientX: 100, pointerId: 1, button: 0 })
		fireEvent.keyDown(slider(), { key: "Escape" })
		expect(now()).toBe("10")
		expect(live).toHaveBeenLastCalledWith(10, { source: "cancel" })
		expect(slider()).not.toHaveAttribute("data-dragging")
		expect(outside).not.toHaveBeenCalled()
		fireEvent.pointerMove(window, { clientX: 180, pointerId: 1 })
		fireEvent.pointerUp(window, { pointerId: 1 })
		expect(now()).toBe("10")
		expect(commit).not.toHaveBeenCalled()
		// With no drag to give up, Escape is the page's again.
		fireEvent.keyDown(slider(), { key: "Escape" })
		expect(outside).toHaveBeenCalledOnce()
		document.removeEventListener("keydown", outside)
	})

	it("turns the keys and the wheel round with an inverted drawing", () => {
		const { rerender } = renderWithProviders(<Range defaultValue={50} wheel map={linearRange("vertical", { inverted: true })} />)
		const press = (key: string, value: string) => {
			fireEvent.keyDown(slider(), { key })
			expect(now(), key).toBe(value)
		}
		press("ArrowDown", "51")
		press("ArrowUp", "50")
		press("PageDown", "60")
		press("PageUp", "50")
		// Across the axis, right is still more.
		press("ArrowRight", "51")
		press("ArrowLeft", "50")
		press("Home", "0")
		press("End", "100")
		press("PageUp", "90")
		slider().focus()
		fireEvent.wheel(slider(), { deltaY: 100 })
		expect(now()).toBe("91")
		rerender(<Range defaultValue={50} map={linearRange("horizontal", { inverted: true })} />)
		press("ArrowLeft", "92")
		press("ArrowRight", "91")
		press("ArrowUp", "92")
	})

	it("takes a mapper of your own, and a finer step for the pointer", () => {
		const map: RangeMap = (event) => event.clientY / 1000
		renderWithProviders(<Range map={map} step={5} pointerStep={0.1} />)
		fireEvent.pointerDown(slider(), { clientY: 123.4, pointerId: 1, button: 0 })
		expect(now()).toBe("12.3")
	})

	it("leaves the other axis to the page's scroll", () => {
		const { rerender } = renderWithProviders(<Range />)
		expect(slider().style.touchAction).toBe("pan-y")
		rerender(<Range map={linearRange("vertical")} />)
		expect(slider().style.touchAction).toBe("pan-x")
		expect(slider()).toHaveAttribute("aria-orientation", "vertical")
		rerender(<Range map={angularRange({ from: 0, to: 90 })} />)
		expect(slider().style.touchAction).toBe("none")
	})

	it("ignores everything while disabled, and stays focusable while read-only", () => {
		const live = vi.fn()
		const { rerender } = renderWithProviders(<Range disabled defaultValue={50} onValueChange={live} />)
		box(slider())
		const poke = () => {
			fireEvent.keyDown(slider(), { key: "ArrowRight" })
			fireEvent.pointerDown(slider(), { clientX: 10, pointerId: 1, button: 0 })
		}
		poke()
		expect(slider()).toHaveAttribute("aria-disabled", "true")
		expect(slider()).toHaveAttribute("tabindex", "-1")
		rerender(<Range readOnly defaultValue={50} onValueChange={live} />)
		poke()
		expect(slider()).toHaveAttribute("aria-readonly", "true")
		expect(slider()).toHaveAttribute("tabindex", "0")
		expect(live).not.toHaveBeenCalled()
	})
})
