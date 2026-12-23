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
