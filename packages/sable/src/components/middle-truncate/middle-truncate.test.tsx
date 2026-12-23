import { describe, expect, it } from "vitest"
import { renderWithProviders, screen, within } from "../../test/render"
import { MiddleTruncate } from "./middle-truncate"

describe("MiddleTruncate", () => {
	it("exposes the full value to assistive tech when truncated", () => {
		const full = "0x1234567890abcdef1234567890"
		renderWithProviders(<MiddleTruncate text={full} data-testid="mt" />)
		const el = screen.getByTestId("mt")
		// The whole value is present (visually hidden) for screen readers …
		expect(within(el).getByText(full)).toBeInTheDocument()
		// … the visible, abbreviated text is hidden from AT …
		expect(el.querySelector('[aria-hidden="true"]')).toHaveTextContent("…")
		// … and the tooltip carries the full value for pointer users.
		expect(el).toHaveAttribute("title", full)
	})

	it("renders short strings verbatim with no tooltip", () => {
		renderWithProviders(<MiddleTruncate text="abc" data-testid="mt" />)
		const el = screen.getByTestId("mt")
		expect(el).toHaveTextContent("abc")
		expect(el).not.toHaveAttribute("title")
		expect(el.querySelector('[aria-hidden="true"]')).toBeNull()
	})

	it("with fit, keeps the whole text and lets only its start give way", () => {
		const full = "Symphony No. 5 in C minor, Op. 67: IV. Allegro"
		renderWithProviders(<MiddleTruncate fit text={full} data-testid="mt" />)
		const el = screen.getByTestId("mt")
		const [start, end] = Array.from(el.querySelector('[aria-hidden="true"]')!.children)
		expect(start).toHaveClass("overflow-hidden", "text-ellipsis")
		// `nowrap` would collapse the space at the join.
		expect(start).not.toHaveClass("truncate")
		expect(end).toHaveClass("shrink-0")
		// From a word boundary, and nothing lost at the join.
		expect(end.textContent).toBe("67: IV. Allegro")
		expect(`${start.textContent}${end.textContent}`).toBe(full)
		expect(within(el).getByText(full)).toHaveClass("sr-only")
		expect(el).toHaveAttribute("title", full)
	})

	it("with fit, cuts no character in half, and a text shorter than its end is all end", () => {
		const parts = (text: string, endChars?: number) => {
			const { container, unmount } = renderWithProviders(<MiddleTruncate fit text={text} endChars={endChars} />)
			const found = Array.from(container.querySelector('[aria-hidden="true"]')!.children, (el) => el.textContent)
			unmount()
			return found
		}
		expect(parts("abc👩‍👩‍👧def", 4)).toEqual(["abc", "👩‍👩‍👧def"])
		expect(parts("Intro")).toEqual(["", "Intro"])
	})
})
