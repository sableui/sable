import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { renderWithProviders, screen } from "../../test/render"
import { Field } from "../form"
import { NumberField } from "./number-field"

describe("NumberField", () => {
	it("increments and decrements via the labelled stepper buttons", async () => {
		const user = userEvent.setup()
		const onValueChange = vi.fn()
		renderWithProviders(
			<NumberField
				defaultValue={5}
				onValueChange={onValueChange}
				aria-label="Qty"
			/>,
		)
		await user.click(screen.getByRole("button", { name: "Increase" }))
		expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(6)

		await user.click(screen.getByRole("button", { name: "Decrease" }))
		await user.click(screen.getByRole("button", { name: "Decrease" }))
		expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(4)
	})

	it("labels the input via aria-label (so getByLabelText resolves it)", () => {
		renderWithProviders(<NumberField defaultValue={1} aria-label="Qty" />)
		expect(screen.getByLabelText("Qty")).toBeInTheDocument()
	})
	it("takes translated stepper labels", () => {
		renderWithProviders(
			<NumberField defaultValue={1} aria-label="Menge" decrementLabel="Verringern" incrementLabel="Erhöhen" />,
		)
		expect(screen.getByRole("button", { name: "Verringern" })).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Erhöhen" })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Increase" })).toBeNull()
	})

	it("stands on each rung of the field ladder, steppers stepping down with it", () => {
		const { container } = renderWithProviders(
			<>
				<NumberField aria-label="md" />
				<NumberField aria-label="sm" size="sm" />
				<NumberField aria-label="xs" size="xs" />
			</>,
		)
		const groups = container.querySelectorAll<HTMLElement>("[role=group]")
		expect(groups[0].className).toContain("h-(--control-md)")
		expect(groups[1].className).toContain("h-(--control-sm)")
		expect(groups[2].className).toContain("h-(--control-xs)")
		expect(groups[2].className).toContain("bg-panel-field")
		const inc = screen.getAllByRole("button", { name: "Increase" })
		expect(inc[0].className).toContain("w-(--control-sm)")
		expect(inc[1].className).toContain("w-(--control-xs)")
	})

	it("sets one large amount in display type, with no box or steppers", () => {
		const { container } = renderWithProviders(
			<NumberField variant="display" leading="$" trailing="USD" min={0} defaultValue={1250} aria-label="Amount" />,
		)
		expect(screen.queryByRole("button")).toBeNull()
		const input = screen.getByRole("textbox", { name: "Amount" })
		expect(input.parentElement?.className).toContain("text-display-xl")
		expect(input.className).toContain("tabular-nums")
		// The unseen copy that gives the input its width follows the value.
		expect(input.previousElementSibling).toHaveTextContent("1,250")
		expect(container.querySelector('[data-slot="number-field-leading"]')).toHaveTextContent("$")
		expect(container.querySelector('[data-slot="number-field-trailing"]')).toHaveTextContent("USD")
	})

	it("asks a phone for the decimal keypad unless the format has no decimals", () => {
		renderWithProviders(
			<>
				<NumberField variant="display" min={0} aria-label="Dollars" />
				<NumberField variant="display" min={0} format={{ maximumFractionDigits: 0 }} aria-label="Yen" />
				<NumberField inputMode="decimal" aria-label="Plain" />
			</>,
		)
		expect(screen.getByLabelText("Dollars")).toHaveAttribute("inputmode", "decimal")
		expect(screen.getByLabelText("Yen")).toHaveAttribute("inputmode", "numeric")
		expect(screen.getByLabelText("Plain")).toHaveAttribute("inputmode", "decimal")
	})

	it("starts typing from a press anywhere on the display field, but not from a control beside the value", async () => {
		const user = userEvent.setup()
		const onValueChange = vi.fn()
		renderWithProviders(
			<NumberField variant="display" leading="$" trailing={<button type="button">USD</button>} min={0} onValueChange={onValueChange} aria-label="Amount" />,
		)
		const input = screen.getByLabelText("Amount")
		await user.click(screen.getByRole("button", { name: "USD" }))
		expect(input).not.toHaveFocus()
		await user.click(screen.getByText("$"))
		expect(input).toHaveFocus()
		await user.keyboard("42.5")
		expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(42.5)
		expect(input.previousElementSibling).toHaveTextContent("42.5")
	})

	it("takes a Field's label, helper and error in the display treatment", () => {
		renderWithProviders(
			<Field label="Amount" description="$40 available" error="More than your balance">
				<NumberField variant="display" leading="$" min={0} defaultValue={90} />
			</Field>,
		)
		const input = screen.getByRole("textbox", { name: "Amount" })
		expect(input).toHaveAttribute("aria-invalid", "true")
		expect(input).toHaveAccessibleDescription("$40 available More than your balance")
	})

	it("raises what sits beside the value by the difference in cap height", () => {
		const { container } = renderWithProviders(<NumberField variant="display" affixAlign="raised" leading="$" aria-label="Amount" />)
		const leading = container.querySelector('[data-slot="number-field-leading"]') as HTMLElement
		expect(leading.className).toContain("-top-[1cap]")
		expect((leading.firstElementChild as HTMLElement).className).toContain("top-[1cap]")
	})

	it("submits under its name", () => {
		const { container } = renderWithProviders(
			<form>
				<NumberField name="qty" defaultValue={3} aria-label="Qty" />
			</form>,
		)
		const data = new FormData(container.querySelector("form") as HTMLFormElement)
		expect(data.get("qty")).toBe("3")
	})
})
