import { describe, expect, it } from "vitest"
import { renderWithProviders, screen } from "../../test/render"
import { PlayingIndicator } from "./playing-indicator"

describe("PlayingIndicator", () => {
	it("moves only while playing, and rests at a different shape when paused", () => {
		const { container, rerender } = renderWithProviders(<PlayingIndicator />)
		const bars = () => [...container.querySelectorAll<HTMLElement>("[data-slot=playing-indicator] > span")]
		expect(bars()).toHaveLength(3)
		for (const bar of bars()) expect(bar).toHaveClass("motion-equalizer")
		const playing = bars().map((bar) => bar.style.scale)
		rerender(<PlayingIndicator playing={false} />)
		for (const bar of bars()) expect(bar).not.toHaveClass("motion-equalizer")
		expect(bars().map((bar) => bar.style.scale)).not.toEqual(playing)
	})

	it("is silent unless it is named", () => {
		const { container, rerender } = renderWithProviders(<PlayingIndicator />)
		expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true")
		rerender(<PlayingIndicator label="Playing now" />)
		expect(screen.getByRole("img", { name: "Playing now" })).toBeInTheDocument()
	})
})
