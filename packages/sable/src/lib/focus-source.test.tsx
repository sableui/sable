import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { Input } from "../components/input"
import { SearchInput } from "../components/search-input"
import { renderWithProviders, screen } from "../test/render"

const source = () => document.documentElement.dataset.focusFrom

describe("focus source", () => {
	it("records how focus arrived, and holds it while the field keeps focus", async () => {
		const user = userEvent.setup()
		renderWithProviders(
			<>
				<Input aria-label="Name" />
				<Input aria-label="Email" />
			</>,
		)
		await user.click(screen.getByLabelText("Name"))
		expect(source()).toBe("pointer")
		await user.keyboard("abc{ArrowLeft}{Enter}")
		expect(source()).toBe("pointer")
		await user.tab()
		expect(screen.getByLabelText("Email")).toHaveFocus()
		expect(source()).toBe("keyboard")
		// A press on the field that already has focus does not move focus.
		await user.click(screen.getByLabelText("Email"))
		expect(source()).toBe("keyboard")
	})

	it("does not count a shortcut as keyboard navigation", async () => {
		const user = userEvent.setup()
		renderWithProviders(
			<>
				<button type="button">Open</button>
				<SearchInput aria-label="Search" />
			</>,
		)
		await user.click(screen.getByRole("button", { name: "Open" }))
		await user.keyboard("{Control>}k{/Control}")
		screen.getByLabelText("Search").focus()
		expect(source()).toBe("pointer")
		expect(screen.getByLabelText("Search")).toHaveClass("field-focus")
	})
})
