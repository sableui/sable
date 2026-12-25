import { expect, it } from "vitest"
import { renderWithProviders } from "../test/render"
import { DashboardPage } from "./dashboard-page"

it("clips each drawing with its own path when the page renders twice", () => {
	const { container } = renderWithProviders(
		<>
			<DashboardPage />
			<DashboardPage />
		</>,
	)
	const ids = [...container.querySelectorAll("clipPath")].map((path) => path.id)
	expect(new Set(ids).size).toBe(2)
	expect([...container.querySelectorAll("g[clip-path]")].map((g) => g.getAttribute("clip-path"))).toEqual(ids.map((id) => `url(#${id})`))
})

it("bleeds the list through DataTable, with one rule: Now", () => {
	const { container } = renderWithProviders(<DashboardPage />)
	const frame = container.querySelector("[data-slot=table-frame]")
	expect(frame).toHaveAttribute("data-bleed")
	expect(frame?.parentElement).toHaveClass("[&_td]:after:hidden", "[&_th]:after:hidden")
	expect(frame?.parentElement?.className).not.toContain("-mx-")
	expect(container.querySelectorAll("tr:has([data-now])")).toHaveLength(1)
})
