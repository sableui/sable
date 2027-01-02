import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Pill } from "./pill"

describe("Pill semantics", () => {
	it("is a toggle only when it holds a selected value", () => {
		render(
			<>
				<Pill selected={false}>Filter</Pill>
				<Pill>Action</Pill>
			</>,
		)
		expect(screen.getByRole("button", { name: "Filter" })).toHaveAttribute("aria-pressed", "false")
		expect(screen.getByRole("button", { name: "Action" })).not.toHaveAttribute("aria-pressed")
	})
})

describe("Pill", () => {
	it("rests on the secondary surface and lifts onto the primary when selected", () => {
		render(
			<>
				<Pill>All</Pill>
				<Pill selected>Mine</Pill>
			</>,
		)
		expect(screen.getByRole("button", { name: "All" }).className).toContain("bg-secondary")
		const selected = screen.getByRole("button", { name: "Mine" })
		expect(selected.className).toContain("bg-primary")
		expect(selected).toHaveAttribute("aria-pressed", "true")
	})

	it("colours a palette family as a category: a wash at rest, the solid colour when chosen", () => {
		render(
			<>
				<Pill tone="blue">Design</Pill>
				<Pill tone="blue" selected>
					Research
				</Pill>
			</>,
		)
		const rest = screen.getByRole("button", { name: "Design" })
		expect(rest.dataset.palette).toBe("blue")
		expect(rest.className).toContain("bg-palette-wash")
		expect(rest.className).not.toContain("bg-secondary")
		const chosen = screen.getByRole("button", { name: "Research" })
		expect(chosen.className).toContain("bg-palette-solid")
		expect(chosen.className).not.toContain("bg-primary")
	})
})

describe("Pill size ladder", () => {
	it.each([
		["lg", "var(--control-sm)", 4],
		["md", "var(--control-xs)", 3],
		["sm", "--spacing(6)", 2],
	] as const)("%s shares its height and spacing step with the icon inset", (size, height, step) => {
		render(<Pill size={size} appearance="outline" icon={<svg />}>All</Pill>)
		const pill = screen.getByRole("button", { name: "All" })
		expect(pill).toHaveClass(
			"sable-pill", "sable-pill-start", "[--pill-border:1px]",
			`[--pill-height:${height}]`, `[--pill-px:--spacing(${step})]`,
		)
		if (size === "lg") expect(pill).toHaveClass("text-label-lg")
	})
})

describe("Pill ghost", () => {
	it("draws no edge at rest and takes the primary tint when selected", () => {
		const { container } = render(
			<>
				<Pill appearance="ghost">Rest</Pill>
				<Pill appearance="ghost" selected>
					Chosen
				</Pill>
			</>,
		)
		const [rest, chosen] = Array.from(container.querySelectorAll("button"))
		expect(rest.className).not.toContain("border")
		expect(rest.className).toContain("sable-surface-interactive")
		expect(chosen.className).toContain("bg-primary/10")
		expect(chosen.className).not.toContain("border")
		expect(chosen).toHaveAttribute("aria-pressed", "true")
	})
})
