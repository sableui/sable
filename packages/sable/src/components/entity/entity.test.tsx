import type { ComponentProps } from "react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { renderWithProviders, screen } from "../../test/render"
import { Entity } from "./entity"

describe("Entity subtitle", () => {
	it("truncates by default and wraps when asked", () => {
		const { rerender } = renderWithProviders(<Entity title="Ada" subtitle="A long description" />)
		expect(screen.getByText("A long description")).toHaveClass("truncate")
		rerender(<Entity title="Ada" subtitle="A long description" subtitleWrap />)
		expect(screen.getByText("A long description")).not.toHaveClass("truncate")
	})
})

describe("Entity title", () => {
	it("truncates by default and takes a second line when asked", () => {
		const { rerender } = renderWithProviders(<Entity title="Fix the currency rounding in the invoice export" />)
		const title = screen.getByText("Fix the currency rounding in the invoice export")
		expect(title).toHaveClass("truncate")
		rerender(<Entity title="Fix the currency rounding in the invoice export" titleWrap />)
		expect(title).toHaveClass("line-clamp-2")
		expect(title).not.toHaveClass("truncate")
	})
})

describe("Entity titleTruncate", () => {
	const title = "Symphony No. 5 in C minor, Op. 67: IV. Allegro"
	it("keeps the end of the title, and names the row by all of it once", () => {
		renderWithProviders(<Entity interactive onSelect={() => {}} titleTruncate="middle" title={title} subtitle="Halden Philharmonic" />)
		expect(screen.getByRole("button", { name: `${title} Halden Philharmonic` })).toBeInTheDocument()
		expect(screen.getByText("67: IV. Allegro")).toHaveClass("shrink-0")
		expect(screen.getByTitle(title)).toHaveClass("text-title-sm", "normal-nums")
		expect(screen.getByTitle(title)).not.toHaveClass("text-mono-sm")
	})
	it("gives way to titleWrap, and to a title that is not text", () => {
		const { rerender } = renderWithProviders(<Entity titleTruncate="middle" titleWrap title={title} />)
		expect(screen.getByText(title)).toHaveClass("line-clamp-2")
		rerender(<Entity titleTruncate="middle" title={<b>Allegro</b>} />)
		expect(screen.getByText("Allegro").parentElement).toHaveClass("truncate")
	})
})

describe("Entity name", () => {
	it("announces the title and subtitle as separate words", () => {
		renderWithProviders(<Entity interactive onSelect={() => {}} title="Refund policy" subtitle="help.atlas.example" />)
		expect(screen.getByRole("button", { name: "Refund policy help.atlas.example" })).toBeInTheDocument()
	})
})

describe("Entity focus", () => {
	it("draws its ring inside the row, where a clipped list cannot cut it", () => {
		renderWithProviders(<Entity interactive onSelect={() => {}} title="Ada" />)
		expect(screen.getByRole("button", { name: "Ada" }).className).toContain("focus-visible:after:ring-inset")
	})
})

describe("Entity", () => {
	it("renders a presentational row (no button role) by default", () => {
		renderWithProviders(<Entity title="Alex" subtitle="@alex" />)
		expect(screen.queryByRole("button")).not.toBeInTheDocument()
		expect(screen.getByText("Alex")).toBeInTheDocument()
	})

	it("activates an interactive row on click and Enter/Space", async () => {
		const user = userEvent.setup()
		const onSelect = vi.fn()
		renderWithProviders(
			<Entity interactive onSelect={onSelect} title="Alex" />,
		)
		const row = screen.getByRole("button", { name: /Alex/ })
		// A real <button> — natively focusable and Enter/Space-operable.
		expect(row.tagName).toBe("BUTTON")

		await user.click(row)
		expect(onSelect).toHaveBeenCalledTimes(1)

		row.focus()
		await user.keyboard("{Enter}")
		expect(onSelect).toHaveBeenCalledTimes(2)

		await user.keyboard(" ")
		expect(onSelect).toHaveBeenCalledTimes(3)
	})

	it("chains a consumer onClick alongside onSelect on an interactive row", async () => {
		const user = userEvent.setup()
		const onSelect = vi.fn()
		const onClick = vi.fn()
		renderWithProviders(
			<Entity
				interactive
				onSelect={onSelect}
				onClick={onClick}
				title="Alex"
			/>,
		)
		await user.click(screen.getByRole("button", { name: /Alex/ }))
		expect(onSelect).toHaveBeenCalledTimes(1)
		expect(onClick).toHaveBeenCalledTimes(1)
	})

	it("applies the comfortable density padding", () => {
		const { container } = renderWithProviders(
			<Entity density="comfortable" title="Alex" />,
		)
		expect((container.firstChild as HTMLElement).className).toContain("px-[var(--entity-px,--spacing(4))]")
	})

	it("defaults to compact padding (the legacy 12px / 10px unless a CardList sets --entity-px)", () => {
		const { container } = renderWithProviders(<Entity title="Alex" />)
		expect((container.firstChild as HTMLElement).className).toContain("px-[var(--entity-px,--spacing(3))]")
	})

	it("reads the hover and focus radius from --entity-radius so a container can square it", () => {
		const { container } = renderWithProviders(
			<Entity interactive onSelect={() => {}} title="Alex" />,
		)
		const radius = "rounded-surface-[var(--entity-radius,var(--radius-md))]"
		expect((container.firstChild as HTMLElement).className).toContain(radius)
		expect(screen.getByRole("button").className).toContain(`after:${radius}`)
	})

	it("marks the current row of a selectable list for sight and for screen readers", () => {
		const { container, rerender } = renderWithProviders(
			<Entity interactive selected onSelect={() => {}} title="Alex" />,
		)
		const row = container.firstChild as HTMLElement
		expect(row).toHaveAttribute("data-selected")
		expect(row.className).toContain("sable-surface-interactive")
		expect(screen.getByRole("button")).toHaveAttribute("aria-current", "true")
		rerender(<Entity interactive onSelect={() => {}} title="Alex" />)
		expect(container.firstChild).not.toHaveAttribute("data-selected")
		expect(screen.getByRole("button")).not.toHaveAttribute("aria-current")
	})
})

describe("Entity as a link", () => {
	it("renders the row's target through render, with the action outside it", () => {
		renderWithProviders(
			<Entity
				interactive
				render={<a href="/people/ada" />}
				title="Ada"
				action={<button type="button">More</button>}
			/>,
		)
		const link = screen.getByRole("link", { name: "Ada" })
		expect(link).toHaveAttribute("href", "/people/ada")
		expect(link).not.toHaveAttribute("type")
		expect(link.className).toContain("after:absolute")
		expect(link).not.toContainElement(screen.getByRole("button", { name: "More" }))
		expect(screen.queryByRole("button", { name: "Ada" })).toBeNull()
	})

	it("marks the selected link as the current page, and a selected button as the current item", () => {
		const { rerender } = renderWithProviders(
			<Entity interactive selected render={<a href="/people/ada" />} title="Ada" />,
		)
		expect(screen.getByRole("link", { name: "Ada" })).toHaveAttribute("aria-current", "page")
		rerender(<Entity interactive selected onSelect={() => {}} title="Ada" />)
		expect(screen.getByRole("button", { name: "Ada" })).toHaveAttribute("aria-current", "true")
	})

	it("treats a router link (a `to` prop) as a link", () => {
		function Link({ to, ...props }: { to: string } & ComponentProps<"a">) {
			return <a href={to} {...props} />
		}
		renderWithProviders(<Entity interactive selected render={<Link to="/people/ada" />} title="Ada" />)
		expect(screen.getByRole("link", { name: "Ada" })).toHaveAttribute("aria-current", "page")
	})

	it("keeps a truncated string title and subtitle readable through title", () => {
		const { container } = renderWithProviders(
			<>
				<Entity title="Christopher Alexander Montgomery III" subtitle="chris@example.com" />
				<Entity title={<b>Ada</b>} subtitle="A wrapped description" subtitleWrap />
			</>,
		)
		expect(container.querySelector('[title="Christopher Alexander Montgomery III"]')).toHaveClass("truncate")
		expect(container.querySelector('[title="chris@example.com"]')).toHaveClass("truncate")
		// An element title has no text to put there, and a wrapped subtitle is not cut.
		expect(container.querySelectorAll("[title]")).toHaveLength(2)
		expect(screen.getByText("A wrapped description")).toHaveClass("wrap-anywhere")
	})
})
