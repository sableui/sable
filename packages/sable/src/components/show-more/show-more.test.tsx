import { fireEvent, render } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ShowMore } from "./show-more"

/** jsdom has no layout: give the content box a height and its text a line height. */
function stubLayout(contentHeight: number, lineHeight: string) {
	vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(contentHeight)
	const real = window.getComputedStyle
	vi.spyOn(window, "getComputedStyle").mockImplementation((el) => {
		const style = real(el)
		return new Proxy(style, {
			get: (target, key) =>
				key === "lineHeight" ? lineHeight : Reflect.get(target, key),
		})
	})
}

afterEach(() => vi.restoreAllMocks())

describe("ShowMore", () => {
	it("clips to a line count measured from the content's line height", () => {
		stubLayout(400, "24px")
		const { container, getByRole } = render(
			<ShowMore collapsedLines={3}>
				<p>Long text</p>
			</ShowMore>,
		)
		const clip = container.querySelector<HTMLElement>(".overflow-hidden")
		expect(clip?.style.maxHeight).toBe("72px")
		expect(getByRole("button", { name: /Show more/ })).toHaveAttribute("aria-expanded", "false")
	})

	it("shows no toggle when the content fits the collapsed lines", () => {
		stubLayout(48, "24px")
		const { queryByRole } = render(
			<ShowMore collapsedLines={3}>
				<p>Short</p>
			</ShowMore>,
		)
		expect(queryByRole("button")).toBeNull()
	})

	it("keeps cut-off links out of the Tab order until it expands, and hands back their own tabindex", () => {
		stubLayout(400, "24px")
		vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
			const bottom = Number(this.dataset.bottom ?? 400)
			return { top: 0, bottom, height: bottom, left: 0, right: 0, width: 0, x: 0, y: 0, toJSON: () => ({}) }
		})
		const { getByRole } = render(
			<ShowMore collapsedHeight={96}>
				<a href="/a" data-bottom="90">Shown</a>
				<a href="/b" data-bottom="110">Cut through</a>
				<div role="button" tabIndex={0} data-bottom="300">Below</div>
			</ShowMore>,
		)
		expect(getByRole("link", { name: "Shown" })).not.toHaveAttribute("tabindex")
		expect(getByRole("link", { name: "Cut through" })).toHaveAttribute("tabindex", "-1")
		expect(getByRole("button", { name: "Below" })).toHaveAttribute("tabindex", "-1")
		fireEvent.click(getByRole("button", { name: /Show more/ }))
		expect(getByRole("link", { name: "Cut through" })).not.toHaveAttribute("tabindex")
		expect(getByRole("button", { name: "Below" })).toHaveAttribute("tabindex", "0")
		fireEvent.click(getByRole("button", { name: /Show less/ }))
		expect(getByRole("link", { name: "Cut through" })).toHaveAttribute("tabindex", "-1")
	})

	it("keeps collapsedHeight as the px fallback", () => {
		stubLayout(400, "24px")
		const { container } = render(
			<ShowMore collapsedHeight={120}>
				<p>Long text</p>
			</ShowMore>,
		)
		expect(container.querySelector<HTMLElement>(".overflow-hidden")?.style.maxHeight).toBe("120px")
	})
})
