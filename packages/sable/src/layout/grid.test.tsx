import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Grid } from "./Grid"

function el(node: ReturnType<typeof render>) {
	return node.container.firstChild as HTMLElement
}

describe("Grid", () => {
	it("takes [row, column] gaps on the rhythm, so a gallery can space rows and columns apart", () => {
		const e = el(render(<Grid cols={2} gap={[5, 3]} />))
		expect(e.style.getPropertyValue("--sable-grid-gap")).toBe("calc(var(--rhythm-unit) * 5)")
		expect(e.style.getPropertyValue("--sable-grid-column-gap")).toBe("calc(var(--rhythm-unit) * 3)")
		// The column gap goes through a cap in styles.css, so twelve columns with a
		// wide gap narrow it on a phone instead of overflowing the page.
		expect(e).toHaveClass("gap-y-(--sable-grid-gap)", "gap-x-(--sable-grid-gap-x)")
	})

	it("emits count vars + the grid-cols attribute in cols mode", () => {
		const e = el(render(<Grid cols={{ base: 2, lg: 4 }} />))
		expect(e).toHaveAttribute("data-sable-grid-cols")
		expect(e.style.getPropertyValue("--cols-base")).toBe("2")
		expect(e.style.getPropertyValue("--cols-lg")).toBe("4")
	})

	it("defaults to a 12-column base", () => {
		const e = el(render(<Grid />))
		expect(e.style.getPropertyValue("--cols-base")).toBe("12")
	})

	it("uses an inline track in minItemWidth mode (no grid-cols attr)", () => {
		const e = el(render(<Grid minItemWidth="11rem" />))
		expect(e).not.toHaveAttribute("data-sable-grid-cols")
		expect(e).toHaveClass("grid", "grid-cols-(--sable-grid-template)")
		expect(e.style.display).toBe("")
		expect(e.style.getPropertyValue("--sable-grid-template")).toContain("minmax(min(11rem, 100%), 1fr)")
	})

	// A lone search result must stay one column wide: with auto-fit the empty
	// tracks collapse and it stretches across the whole row.
	it("keeps empty columns by default, so sparse items keep their size", () => {
		const e = el(render(<Grid minItemWidth="11rem"><div /></Grid>))
		const template = e.style.getPropertyValue("--sable-grid-template")
		expect(template).toContain("auto-fill")
		expect(template).not.toContain("auto-fit")
	})

	it("stretches items across the row with track=fit", () => {
		const e = el(render(<Grid minItemWidth="11rem" track="fit" />))
		expect(e.style.getPropertyValue("--sable-grid-template")).toContain("auto-fit")
	})
})
