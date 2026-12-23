import { axe } from "jest-axe"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { formatMediaTime } from "../../lib/media-time"
import { act, fireEvent, renderWithProviders, screen } from "../../test/render"
import { MediaScrubber, type MediaScrubberProps } from "./media-scrubber"

afterEach(() => vi.useRealTimers())

function Player({ onSeek, ...props }: Partial<MediaScrubberProps>) {
	const [position, setPosition] = useState(84)
	return (
		<MediaScrubber
			position={position}
			duration={220}
			onSeek={(seconds) => {
				onSeek?.(seconds)
				setPosition(seconds)
			}}
			{...props}
		/>
	)
}

const slider = () => screen.getByRole("slider", { name: "Seek" })
const times = (root: HTMLElement) =>
	[...root.querySelectorAll("[data-slot=media-scrubber-time]")].map((el) => el.textContent)

describe("formatMediaTime", () => {
	it("writes minutes, hours, and an unknown length", () => {
		expect(formatMediaTime(4)).toBe("0:04")
		expect(formatMediaTime(220.9)).toBe("3:40")
		expect(formatMediaTime(3725)).toBe("1:02:05")
		expect(formatMediaTime(250, 7200)).toBe("0:04:10")
		expect(formatMediaTime(Number.NaN)).toBe("--:--")
	})
})

describe("MediaScrubber", () => {
	it("shows elapsed and remaining or total time, and speaks the position", () => {
		const { container, rerender } = renderWithProviders(<MediaScrubber position={84} duration={220} />)
		expect(times(container)).toEqual(["1:24", "-2:16"])
		expect(slider()).toHaveAttribute("aria-valuetext", "1 minute 24 seconds of 3 minutes 40 seconds")
		rerender(<MediaScrubber position={84} duration={220} endTime="total" />)
		expect(times(container)).toEqual(["1:24", "3:40"])
	})

	it("seeks from the keyboard", () => {
		const onSeek = vi.fn()
		renderWithProviders(<Player onSeek={onSeek} />)
		const press = (key: string, init = {}) => fireEvent.keyDown(slider(), { key, ...init })
		press("ArrowRight")
		expect(onSeek).toHaveBeenLastCalledWith(89)
		press("ArrowDown")
		expect(onSeek).toHaveBeenLastCalledWith(84)
		press("ArrowRight", { shiftKey: true })
		expect(onSeek).toHaveBeenLastCalledWith(114)
		press("PageUp")
		expect(onSeek).toHaveBeenLastCalledWith(144)
		press("PageDown")
		expect(onSeek).toHaveBeenLastCalledWith(114)
		press("End")
		expect(onSeek).toHaveBeenLastCalledWith(220)
		press("Home")
		expect(onSeek).toHaveBeenLastCalledWith(0)
		press("ArrowLeft")
		expect(onSeek).toHaveBeenLastCalledWith(0)
	})

	it("holds the asked-for place until the media moves, then follows it", () => {
		const { rerender } = renderWithProviders(<MediaScrubber position={84} duration={220} onSeek={() => {}} />)
		fireEvent.keyDown(slider(), { key: "ArrowRight" })
		fireEvent.keyDown(slider(), { key: "ArrowRight" })
		expect(slider()).toHaveAttribute("aria-valuenow", "94")
		rerender(<MediaScrubber position={94.2} duration={220} onSeek={() => {}} />)
		expect(slider()).toHaveAttribute("aria-valuenow", "94.2")
	})

	it("goes back to the truth when the media refuses the seek", () => {
		vi.useFakeTimers()
		renderWithProviders(<MediaScrubber position={84} duration={220} onSeek={() => {}} />)
		fireEvent.keyDown(slider(), { key: "End" })
		expect(slider()).toHaveAttribute("aria-valuenow", "220")
		act(() => vi.advanceTimersByTime(1100))
		expect(slider()).toHaveAttribute("aria-valuenow", "84")
	})

	it("previews the time under a mouse, and not under a finger", () => {
		const { container } = renderWithProviders(<Player />)
		const rail = container.querySelector("[data-slot=media-scrubber]")?.children[1] as HTMLElement
		rail.getBoundingClientRect = () => ({ left: 0, width: 200, right: 200, top: 0, bottom: 20, height: 20, x: 0, y: 0, toJSON() {} })
		const preview = () => container.querySelector("[data-slot=media-scrubber-preview]")
		fireEvent.pointerMove(rail, { clientX: 100, pointerType: "mouse" })
		expect(preview()).toHaveTextContent("1:50")
		fireEvent.pointerLeave(rail)
		expect(preview()).toBeNull()
		fireEvent.pointerMove(rail, { clientX: 100, pointerType: "touch" })
		expect(preview()).toBeNull()
	})

	it("draws what has loaded, and drops the times at sm", () => {
		const { container } = renderWithProviders(<MediaScrubber size="sm" position={84} duration={220} buffered={110} />)
		expect(container.querySelector("[data-slot=media-scrubber-buffered]")).toHaveStyle({ width: "50%" })
		expect(times(container)).toEqual([])
	})

	const rail = (container: HTMLElement) => {
		const control = container.querySelector("[data-slot=media-scrubber-thumb]")?.parentElement?.parentElement as HTMLElement
		control.getBoundingClientRect = () => ({ left: 0, width: 220, right: 220, top: 0, bottom: 20, height: 20, x: 0, y: 0, toJSON() {} })
		return control
	}

	it("follows a drag and seeks once, on release", () => {
		const onSeek = vi.fn()
		const onScrub = vi.fn()
		const { container } = renderWithProviders(<Player onSeek={onSeek} onScrub={onScrub} />)
		fireEvent.pointerDown(rail(container), { clientX: 100, pointerId: 1, button: 0, buttons: 1 })
		fireEvent.pointerMove(document, { clientX: 120, pointerId: 1, buttons: 1 })
		fireEvent.pointerMove(document, { clientX: 150, pointerId: 1, buttons: 1 })
		expect(slider()).toHaveAttribute("aria-valuenow", "150")
		expect(onScrub.mock.calls.flat()).toEqual([100, 120, 150])
		expect(onSeek).not.toHaveBeenCalled()
		fireEvent.pointerUp(document, { clientX: 150, pointerId: 1 })
		expect(onSeek).toHaveBeenCalledExactlyOnceWith(150)
	})

	it("does not seek when the thumb is pressed and not moved", () => {
		const onSeek = vi.fn()
		const { container } = renderWithProviders(<Player onSeek={onSeek} />)
		fireEvent.pointerDown(rail(container), { clientX: 150, pointerId: 1, button: 0, buttons: 1 })
		fireEvent.pointerUp(document, { clientX: 150, pointerId: 1 })
		fireEvent.keyDown(slider(), { key: "ArrowRight" })
		expect(onSeek).toHaveBeenLastCalledWith(155)
		onSeek.mockClear()
		// Base UI would commit 150 here: the last value the pointer changed.
		const thumb = container.querySelector("[data-slot=media-scrubber-thumb]") as HTMLElement
		fireEvent.pointerDown(thumb, { clientX: 155, pointerId: 1, button: 0, buttons: 1 })
		fireEvent.pointerUp(document, { clientX: 155, pointerId: 1 })
		expect(onSeek).not.toHaveBeenCalled()
		expect(slider()).toHaveAttribute("aria-valuenow", "155")
	})

	it("keeps a sideways finger from scrolling something behind it", () => {
		const { container } = renderWithProviders(<Player />)
		expect(rail(container)).toHaveClass("[touch-action:pan-y]")
	})

	it("gives a drawn control the time, the steps and one seek per drag", () => {
		const onSeek = vi.fn()
		const onScrub = vi.fn()
		const { container } = renderWithProviders(
			<Player
				onSeek={onSeek}
				onScrub={onScrub}
				buffered={150}
				map={(event) => event.clientY / 220}
				render={({ fraction, position, buffered, dragging, props }) => (
					<div {...props} data-state={`${position}/${buffered}/${fraction.toFixed(2)}/${dragging}`} />
				)}
			/>,
		)
		expect(times(container)).toEqual([])
		expect(slider()).toHaveAttribute("aria-valuetext", "1 minute 24 seconds of 3 minutes 40 seconds")
		expect(slider()).toHaveAttribute("data-state", "84/150/0.38/false")
		fireEvent.keyDown(slider(), { key: "ArrowRight" })
		fireEvent.keyDown(slider(), { key: "PageUp" })
		expect(onSeek.mock.calls.flat()).toEqual([89, 119])
		fireEvent.pointerDown(slider(), { clientY: 110, pointerId: 1, button: 0 })
		fireEvent.pointerMove(window, { clientY: 11, pointerId: 1 })
		expect(slider()).toHaveAttribute("data-state", "11/150/0.05/true")
		expect(onSeek).toHaveBeenCalledTimes(2)
		fireEvent.pointerUp(window, { pointerId: 1 })
		expect(onSeek).toHaveBeenLastCalledWith(11)
		expect(onScrub.mock.calls.flat()).toEqual([110, 11])
	})

	it("tells a drawn control that its drag was cancelled, and puts the position back", () => {
		const onSeek = vi.fn()
		const onScrubCancel = vi.fn()
		renderWithProviders(
			<Player
				onSeek={onSeek}
				onScrubCancel={onScrubCancel}
				map={(event) => event.clientY / 220}
				render={({ position, dragging, cancelled, props }) => <div {...props} data-state={`${position}/${dragging}/${cancelled}`} />}
			/>,
		)
		const state = () => slider().getAttribute("data-state")
		const drag = () => {
			fireEvent.pointerDown(slider(), { clientY: 110, pointerId: 1, button: 0 })
			fireEvent.pointerMove(window, { clientY: 200, pointerId: 1 })
			expect(state()).toBe("200/true/false")
		}
		expect(state()).toBe("84/false/false")
		drag()
		fireEvent.pointerCancel(window, { pointerId: 1 })
		expect(state()).toBe("84/false/true")
		expect(onScrubCancel).toHaveBeenLastCalledWith(84)
		drag()
		fireEvent.keyDown(slider(), { key: "Escape" })
		fireEvent.pointerUp(window, { pointerId: 1 })
		expect(state()).toBe("84/false/true")
		expect(onScrubCancel).toHaveBeenCalledTimes(2)
		expect(onSeek).not.toHaveBeenCalled()
		fireEvent.keyDown(slider(), { key: "ArrowRight" })
		expect(state()).toBe("89/false/false")
	})

	it("goes back to a seek still on its way, not to before it", () => {
		renderWithProviders(
			<MediaScrubber position={84} duration={220} onSeek={() => {}} map={(event) => event.clientY / 220} render={({ position, props }) => <div {...props} data-at={position} />} />,
		)
		fireEvent.keyDown(slider(), { key: "End" })
		fireEvent.pointerDown(slider(), { clientY: 110, pointerId: 1, button: 0 })
		expect(slider()).toHaveAttribute("data-at", "110")
		fireEvent.pointerCancel(window, { pointerId: 1 })
		expect(slider()).toHaveAttribute("data-at", "220")
	})

	it("cancels a drag on its own rail too, and ignores the rest of the gesture", () => {
		const onSeek = vi.fn()
		const onScrubCancel = vi.fn()
		const { container } = renderWithProviders(<Player onSeek={onSeek} onScrubCancel={onScrubCancel} />)
		for (const cancel of [() => fireEvent.keyDown(slider(), { key: "Escape" }), () => fireEvent.pointerCancel(rail(container), { pointerId: 1 })]) {
			onSeek.mockClear()
			fireEvent.pointerDown(rail(container), { clientX: 100, pointerId: 1, button: 0, buttons: 1 })
			fireEvent.pointerMove(document, { clientX: 150, pointerId: 1, buttons: 1 })
			cancel()
			expect(slider()).toHaveAttribute("aria-valuenow", "84")
			expect(onScrubCancel).toHaveBeenLastCalledWith(84)
			fireEvent.pointerMove(document, { clientX: 180, pointerId: 1, buttons: 1 })
			fireEvent.pointerUp(document, { clientX: 180, pointerId: 1 })
			expect(slider()).toHaveAttribute("aria-valuenow", "84")
			expect(onSeek).not.toHaveBeenCalled()
		}
		fireEvent.keyDown(slider(), { key: "End" })
		expect(onSeek).toHaveBeenLastCalledWith(220)
	})

	it("is disabled while the length is unknown", () => {
		const { container } = renderWithProviders(<MediaScrubber position={0} duration={Number.NaN} />)
		expect(slider()).toBeDisabled()
		expect(times(container)).toEqual(["--:--", "--:--"])
	})

	it("has no axe violations", async () => {
		const { container } = renderWithProviders(<Player />)
		expect((await axe(container)).violations).toEqual([])
	})
})
