import { axe } from "jest-axe"
import { describe, expect, it } from "vitest"
import { DensityProvider } from "../../lib/density"
import { renderWithProviders, screen, within } from "../../test/render"
import { Timeline, TimelineItem } from "./timeline"

describe("Timeline", () => {
	it("is a labelled ordered list whose lines read as sentences", async () => {
		const { container } = renderWithProviders(
			<Timeline aria-label="Activity">
				<TimelineItem icon="kanban" author="Mara Kim" event="moved the deal to Proposal" time="3d" />
				<TimelineItem author="Mara Kim" event="logged a call" time="5d">
					Wants the annual price.
				</TimelineItem>
			</Timeline>,
		)
		const list = screen.getByRole("list", { name: "Activity" })
		expect(list.tagName).toBe("OL")
		const [move, call] = within(list).getAllByRole("listitem")
		expect(move).toHaveTextContent("Mara Kim moved the deal to Proposal 3d")
		// Space sets the time apart, not a separator character.
		expect(within(move).getByText("moved the deal to Proposal", { exact: false, selector: "span" })).toHaveClass("me-2")
		expect(within(call).getByText("Wants the annual price.")).toBeInTheDocument()
		expect((await axe(container)).violations).toEqual([])
	})

	it("marks an item with its leading node, else its icon, else a dot", () => {
		const { container } = renderWithProviders(
			<Timeline aria-label="Activity">
				<TimelineItem leading={<span>MK</span>} icon="kanban" event="a" />
				<TimelineItem icon="warning" tone="destructive" event="b" />
				<TimelineItem event="c" />
			</Timeline>,
		)
		const [avatar, icon, dot] = container.querySelectorAll("li")
		expect(within(avatar).getByText("MK")).toBeInTheDocument()
		expect(avatar.querySelector("[data-icon]")).toBeNull()
		expect(icon.querySelector('[data-icon="warning"]')?.parentElement).toHaveClass("text-destructive", "bg-muted")
		expect(dot.querySelector("[data-icon]")).toBeNull()
	})

	it("draws no body for an event its line says in full", () => {
		const { container } = renderWithProviders(
			<Timeline aria-label="Activity">
				<TimelineItem event="created the deal" />
			</Timeline>,
		)
		expect(container.querySelector("li > div")?.children).toHaveLength(1)
	})

	it("narrows the mark column in a compact scope", () => {
		renderWithProviders(
			<DensityProvider value="compact">
				<Timeline aria-label="Activity">
					<TimelineItem event="created the deal" />
				</Timeline>
			</DensityProvider>,
		)
		expect(screen.getByRole("list")).toHaveClass("[--timeline-mark:--spacing(5)]")
	})

	it("puts an event's actions at the end of the item, revealed by the item", () => {
		renderWithProviders(
			<Timeline aria-label="Activity">
				<TimelineItem event="logged a call" actions={<button type="button">Edit</button>} />
				<TimelineItem event="created the deal" />
			</Timeline>,
		)
		const [call, created] = screen.getAllByRole("listitem")
		const slot = within(call).getByRole("button", { name: "Edit" }).parentElement
		expect(slot).toBe(call.lastElementChild)
		expect(slot).toHaveClass("reveal-on-hover")
		expect(call).toHaveAttribute("data-reveal-scope")
		expect(created).not.toHaveAttribute("data-reveal-scope")
	})
})
