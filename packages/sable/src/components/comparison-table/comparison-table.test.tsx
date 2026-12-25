import { axe } from "jest-axe"
import { describe, expect, it } from "vitest"
import { renderWithProviders, screen, within } from "../../test/render"
import { ComparisonTable } from "./comparison-table"

const km = (n: number) => `${n} km`

function setup(extra = {}) {
	return renderWithProviders(
		<ComparisonTable
			caption="Fjell compared with Havn"
			subjects={["Fjell", "Havn"]}
			rows={[
				{ label: "Range", values: [120, 95], better: "higher", format: km },
				{ label: "Weight", values: [2.4, 2.1], better: "lower" },
				{ label: "Gears", values: [8, 8], better: "higher" },
				{ label: "Wheel", values: [28, 27] },
				{ label: "Frame", values: ["Steel", "Aluminium"] },
			]}
			{...extra}
		/>,
	)
}
const cells = (name: string) => within(screen.getByRole("row", { name: new RegExp(name) })).getAllByRole("cell")

describe("ComparisonTable", () => {
	it("is a named table whose every value points at its subject and its measure", async () => {
		const { container } = setup()
		expect(screen.getByRole("table", { name: "Fjell compared with Havn" })).toBeInTheDocument()
		for (const [side, subject] of ["Fjell", "Havn"].entries()) {
			const named = cells("Range")[side].getAttribute("headers")?.split(" ").map((id) => document.getElementById(id)?.textContent)
			expect(named).toEqual([subject, "Range"])
		}
		expect((await axe(container)).violations).toEqual([])
	})

	it("writes the difference on the side that wins, in the row's unit, without float noise", () => {
		setup()
		expect(cells("Range")[0]).toHaveTextContent("120 km, better by +25 km")
		expect(cells("Range")[1]).toHaveTextContent(/^95 km$/)
		expect(cells("Weight")[1]).toHaveTextContent("2.1, better by −0.3")
	})

	it("names no winner for a tie, an unranked measure or text", () => {
		setup()
		for (const row of ["Gears", "Wheel", "Frame"]) for (const cell of cells(row)) expect(cell).not.toHaveAttribute("data-winner")
	})

	it("calls a difference that reads as zero a tie", () => {
		setup({
			rows: [
				{ label: "Drag", values: [0.3000001, 0.3], better: "lower" },
				{ label: "Reach", values: [410.4, 410.2], better: "higher", format: (n: number) => `${Math.round(n)} km` },
			],
		})
		for (const row of ["Drag", "Reach"]) {
			for (const cell of cells(row)) {
				expect(cell).not.toHaveAttribute("data-winner")
				expect(cell).not.toHaveTextContent("better by")
			}
		}
	})

	it("still ranks a very small difference its format can show", () => {
		setup({ rows: [{ label: "Leak", values: [3e-7, 1e-7], better: "lower", format: (n: number) => n.toExponential() }] })
		expect(cells("Leak")[1]).toHaveTextContent("1e-7, better by −2e-7")
	})

	it("draws both bars of a row on one scale, and none for text", () => {
		const { container } = setup({ bars: true })
		const widths = [...container.querySelectorAll<HTMLElement>("[data-slot=comparison-bar]")].map((bar) => bar.style.width)
		expect(widths).toHaveLength(8)
		expect(widths[0]).toBe("100%")
		expect(Number.parseFloat(widths[1])).toBeCloseTo((95 / 120) * 100, 1)
	})
})
