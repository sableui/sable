import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Code } from "./code"

describe("Code", () => {
	it("keeps a short name on one line, up to 24 characters", () => {
		render(
			<>
				<Code>--code</Code>
				<Code>{"x".repeat(24)}</Code>
			</>,
		)
		expect(screen.getByText("--code")).toHaveClass("whitespace-nowrap")
		expect(screen.getByText("x".repeat(24))).toHaveClass("whitespace-nowrap")
	})

	it("wraps longer code, inside a word if it must", () => {
		render(<Code>{"x".repeat(25)}</Code>)
		const code = screen.getByText("x".repeat(25))
		expect(code).toHaveClass("wrap-break-word")
		expect(code).not.toHaveClass("whitespace-nowrap")
	})

	it("counts text split into several children and elements", () => {
		const name = "color"
		const { container } = render(
			<>
				<Code>--{name}</Code>
				<Code>
					pnpm exec <b>sable doctor --fix --json</b>
				</Code>
			</>,
		)
		const [short, long] = container.querySelectorAll("code")
		expect(short).toHaveClass("whitespace-nowrap")
		expect(long).toHaveClass("wrap-break-word")
	})

	it("treats a component that draws its own text as long", () => {
		const Path = () => "packages/sable/src/components/code/code.tsx"
		const { container } = render(
			<Code>
				<Path />
			</Code>,
		)
		expect(container.querySelector("code")).toHaveClass("wrap-break-word")
	})

	it("lets the caller decide", () => {
		render(<Code className="whitespace-normal">--code</Code>)
		expect(screen.getByText("--code")).not.toHaveClass("whitespace-nowrap")
	})
})
