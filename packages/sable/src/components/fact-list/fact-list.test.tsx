import { axe } from "jest-axe"
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, fireEvent, renderWithProviders, screen } from "../../test/render"
import { FactItem, FactList } from "./fact-list"

function mockClipboard() {
	const writeText = vi.fn().mockResolvedValue(undefined)
	Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true, writable: true })
	return writeText
}

afterEach(() => {
	vi.restoreAllMocks()
})

describe("FactList", () => {
	it("pairs each term with its value in a dl", async () => {
		const { container } = renderWithProviders(
			<FactList aria-label="Deployment">
				<FactItem term="Branch">main</FactItem>
				<FactItem term="Commit" copyable>
					bcc73e6
				</FactItem>
			</FactList>,
		)
		expect(container.querySelector("dl")).toBeInTheDocument()
		expect(screen.getAllByRole("term").map((n) => n.textContent)).toEqual(["Branch", "Commit"])
		expect(screen.getAllByRole("definition")[0]).toHaveTextContent("main")
		expect((await axe(container)).violations).toEqual([])
	})

	it("sets figures large, still term before value for a screen reader", async () => {
		const { container } = renderWithProviders(
			<FactList appearance="figures" divided termWidth="10rem" aria-label="Route">
				<FactItem term="Climb">1,180 m</FactItem>
				<FactItem term="Rest days" />
			</FactList>,
		)
		expect(container.querySelector("dl")?.style.getPropertyValue("--fact-term")).toBe("10rem")
		const value = screen.getAllByRole("definition")[0]
		expect(value).toHaveClass("text-num-display")
		expect(value.previousElementSibling).toHaveTextContent("Climb")
		expect(value.parentElement).not.toHaveClass("border-t")
		expect((await axe(container)).violations).toEqual([])
	})

	it("names the copy button after the fact, copies the value and says so", async () => {
		const writeText = mockClipboard()
		renderWithProviders(
			<FactList>
				<FactItem term="Commit" copyable>
					bcc73e6
				</FactItem>
				<FactItem term="DNS name" copyable>
					fares
				</FactItem>
				<FactItem term="Took">48s</FactItem>
			</FactList>,
		)
		expect(screen.getByRole("button", { name: "Copy DNS name fares" })).toBeInTheDocument()
		expect(screen.getAllByRole("button")).toHaveLength(2)
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "Copy commit bcc73e6" }))
		})
		expect(writeText).toHaveBeenCalledWith("bcc73e6")
		expect(screen.getAllByRole("status")[0]).toHaveTextContent("Copied")
	})

	it("keeps room for the copy button at the end of every line, so it never drops to its own", () => {
		renderWithProviders(
			<FactList>
				<FactItem term="Address" copyable>
					trip-planner.example
				</FactItem>
				<FactItem term="Branch">main</FactItem>
			</FactList>,
		)
		const [address, branch] = screen.getAllByRole("definition")
		expect(address.className).toMatch(/(^| )pe-/)
		expect(screen.getByRole("button").parentElement?.className).toMatch(/(^| )-me-/)
		expect(branch.className).not.toMatch(/(^| )pe-/)
	})

	it("copies the text it is given when the value is a node", async () => {
		const writeText = mockClipboard()
		renderWithProviders(
			<FactList>
				<FactItem term="Website" copyable="https://halden.example" copyLabel="Copier le site" copiedLabel="Copié">
					<a href="https://halden.example">halden.example</a>
				</FactItem>
			</FactList>,
		)
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "Copier le site" }))
		})
		expect(writeText).toHaveBeenCalledWith("https://halden.example")
		expect(screen.getByRole("status")).toHaveTextContent("Copié")
	})

	it("joins text split across JSX expressions", () => {
		const n = 214
		renderWithProviders(
			<FactList>
				<FactItem term="Release" copyable>
					#{n}
				</FactItem>
			</FactList>,
		)
		expect(screen.getByRole("button", { name: "Copy release #214" })).toBeInTheDocument()
	})

	it("writes out an empty value, with nothing to copy, and keeps 0", () => {
		renderWithProviders(
			<FactList>
				<FactItem term="Owner" copyable />
				<FactItem term="Phone">{""}</FactItem>
				<FactItem term="City" emptyLabel="Unknown">
					{null}
				</FactItem>
				<FactItem term="Errors">{0}</FactItem>
			</FactList>,
		)
		expect(screen.getAllByRole("definition").map((n) => n.textContent)).toEqual(["Not set", "Not set", "Unknown", "0"])
		expect(screen.queryByRole("button")).toBeNull()
	})

	it("shortens a long value in the middle on request, keeping the whole text", () => {
		const digest = "sha256:9f2c4e7a1b3d5f60c8e2a4b6d8f0e1c3a5b7d9f2"
		renderWithProviders(
			<FactList>
				<FactItem term="Digest" mono truncate="middle" copyable>
					{digest}
				</FactItem>
			</FactList>,
		)
		expect(screen.getByTitle(digest)).toHaveClass("text-mono-caption")
		expect(screen.getByRole("button", { name: `Copy digest ${digest}` })).toBeInTheDocument()
	})

	it("stacks, and fixes the term column on request", () => {
		const { container, rerender } = renderWithProviders(
			<FactList orientation="vertical">
				<FactItem term="A">b</FactItem>
			</FactList>,
		)
		expect(container.querySelector("dl > div")).toHaveClass("flex-col")
		rerender(
			<FactList termWidth="7rem">
				<FactItem term="A">b</FactItem>
			</FactList>,
		)
		expect(container.querySelector("dl")?.style.getPropertyValue("--fact-term")).toBe("7rem")
		expect(container.querySelector("dl > div")).toHaveClass("grid-cols-subgrid")
	})
})
