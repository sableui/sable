import { act } from "@testing-library/react"
import { axe } from "jest-axe"
import { afterEach, describe, expect, it, vi } from "vitest"
import { renderWithProviders, screen, within } from "../../test/render"
import { Button } from "../button"
import { ActionBar } from "./action-bar"

const rect = (top: number, bottom: number) => ({ top, bottom, height: bottom - top, left: 0, right: 0, width: 0, x: 0, y: top, toJSON() {} }) as DOMRect

/** jsdom lays nothing out: place the content and the bar by hand. */
function place(content: HTMLElement, bar: HTMLElement, { end, top, position = "sticky" }: { end: number; top: number; position?: string }) {
	content.getBoundingClientRect = () => rect(0, end)
	bar.getBoundingClientRect = () => rect(top, top + 64)
	bar.style.position = position
}

async function scroll() {
	await act(async () => {
		document.dispatchEvent(new Event("scroll"))
		await new Promise((done) => requestAnimationFrame(() => done(null)))
	})
}

afterEach(() => {
	vi.restoreAllMocks()
	document.documentElement.style.scrollPaddingBottom = ""
})

const Page = (props: Partial<Parameters<typeof ActionBar>[0]>) => (
	<main>
		<div data-testid="content">Evidence</div>
		<ActionBar start={<Button variant="ghost">Back</Button>} note="Nothing is sent yet." actions={<Button>Continue</Button>} {...props} />
	</main>
)

describe("ActionBar", () => {
	it("is a named group with back, note and actions in reading order", async () => {
		const { container } = renderWithProviders(<Page label="Import" />)
		const bar = screen.getByRole("group", { name: "Import" })
		expect(bar).toHaveTextContent("BackNothing is sent yet.Continue")
		expect(within(bar).getAllByRole("button").map((b) => b.textContent)).toEqual(["Back", "Continue"])
		expect((await axe(container)).violations).toEqual([])
	})

	it("draws its edge only while content is beneath it", async () => {
		renderWithProviders(<Page />)
		const bar = screen.getByRole("group", { name: "Actions" })
		const content = screen.getByTestId("content")
		place(content, bar, { end: 900, top: 536 })
		await scroll()
		expect(bar).toHaveAttribute("data-overlapping")
		// The end of the page: the bar rests after the content.
		place(content, bar, { end: 536.4, top: 536 })
		await scroll()
		expect(bar).not.toHaveAttribute("data-overlapping")
	})

	it("draws no edge and pads nothing where it is not pinned", async () => {
		renderWithProviders(<Page staticFrom="lg" />)
		const bar = screen.getByRole("group", { name: "Actions" })
		expect(bar).toHaveClass("sticky", "lg:static", "lg:bg-transparent")
		place(screen.getByTestId("content"), bar, { end: 900, top: 100, position: "static" })
		await scroll()
		expect(bar).not.toHaveAttribute("data-overlapping")
		expect(document.documentElement.style.scrollPaddingBottom).toBe("")
	})

	it("keeps focused fields above it with scroll padding, and takes it away", async () => {
		const { unmount } = renderWithProviders(<Page />)
		place(screen.getByTestId("content"), screen.getByRole("group"), { end: 900, top: 536 })
		await scroll()
		expect(document.documentElement.style.scrollPaddingBottom).toBe("64px")
		unmount()
		expect(document.documentElement.style.scrollPaddingBottom).toBe("")
	})

	it("leaves the app's own scroll padding alone", async () => {
		document.documentElement.style.scrollPaddingBottom = "10px"
		const { unmount } = renderWithProviders(<Page />)
		place(screen.getByTestId("content"), screen.getByRole("group"), { end: 900, top: 536 })
		await scroll()
		unmount()
		expect(document.documentElement.style.scrollPaddingBottom).toBe("10px")
	})

	it("stands above a BottomNav", () => {
		renderWithProviders(<Page />)
		expect(screen.getByRole("group").className).toContain("[data-sable-bottom-nav]")
	})
})
