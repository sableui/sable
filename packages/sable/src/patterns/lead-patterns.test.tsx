import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { renderWithProviders, screen, within } from "../test/render"
import { BrandLandingPage } from "./brand-landing-page"
import { DashboardPage } from "./dashboard-page"
import { FlowPage } from "./flow-page"
import { LandingPage } from "./landing-page"

describe("DashboardPage", () => {
	it("leads with one answer, and names the ship that is in trouble", () => {
		renderWithProviders(<DashboardPage />)
		const answer = screen.getByRole("heading", { level: 1 })
		expect(answer).toHaveTextContent("Maren Skov has water from 15:23 until 17:57.")
		expect(answer).toHaveClass("text-num-2xl")
		expect(document.querySelectorAll(".text-num-2xl")).toHaveLength(1)
		expect(screen.getByRole("button", { name: /Calder Venture.*20:10/ })).toBeInTheDocument()
	})

	it("answers for the ship picked in the drawing or the list", async () => {
		renderWithProviders(<DashboardPage />)
		const answer = screen.getByRole("heading", { level: 1 })
		await userEvent.click(within(screen.getByRole("region", { name: "Water over the bar" })).getByRole("button", { name: /Isla Corran/ }))
		expect(answer).toHaveTextContent("Isla Corran has water at any hour.")
		await userEvent.click(within(screen.getByRole("table")).getByText("Aldous Grey"))
		expect(answer).toHaveTextContent("Aldous Grey crossed at 13:00")
	})

	it("moves a ship with no water to the next tide and says so", async () => {
		renderWithProviders(<DashboardPage />)
		await userEvent.click(screen.getByRole("button", { name: /Calder Venture.*20:10/ }))
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Calder Venture has no water at 20:10.")
		await userEvent.click(screen.getByRole("button", { name: "Move to 03:10" }))
		expect(screen.getByRole("status")).toHaveTextContent("Calder Venture moved to 03:10")
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Calder Venture has water from 03:07 until 07:03.")
		expect(screen.queryByText(/No water at/)).not.toBeInTheDocument()
	})
})

describe("FlowPage", () => {
	it("moves focus to each step's question, and leaves it alone on first load", async () => {
		renderWithProviders(<FlowPage />)
		const heading = (name: string) => screen.getByRole("heading", { level: 1, name })
		expect(heading("Which file?")).not.toHaveFocus()
		await userEvent.click(screen.getByRole("button", { name: "Try a sample of 53" }))
		await userEvent.click(screen.getByRole("button", { name: "Continue" }))
		expect(heading("Which column is which?")).toHaveFocus()
		await userEvent.click(screen.getByRole("button", { name: "Back" }))
		expect(heading("Which file?")).toHaveFocus()
		await userEvent.click(screen.getByRole("button", { name: "Continue" }))
		await userEvent.click(screen.getByRole("button", { name: "Continue" }))
		await userEvent.click(screen.getByRole("button", { name: "Import 48 companies" }))
		expect(heading("48 companies imported")).toHaveFocus()
	})
})

describe.each([
	["LandingPage", LandingPage],
	["BrandLandingPage", BrandLandingPage],
])("%s", (_, Page) => {
	it("opens and closes on the same two actions, with one h1", () => {
		renderWithProviders(<Page />)
		expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
		const main = screen.getByRole("main")
		const actions = [...main.querySelectorAll("a[href]")].map((a) => `${a.textContent} ${a.getAttribute("href")}`)
		expect(actions).toHaveLength(4)
		expect(actions.slice(2)).toEqual(actions.slice(0, 2))
	})
})
