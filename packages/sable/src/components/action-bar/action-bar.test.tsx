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

	it("keeps the padding for the bar that stays when two overlap", async () => {
		const Two = ({ first, second }: { first: boolean; second: boolean }) => (
			<main>
				<div>Evidence</div>
				{first ? <ActionBar key="a" label="First" actions={<Button>Continue</Button>} /> : null}
				{second ? <ActionBar key="b" label="Second" actions={<Button>Continue</Button>} /> : null}
			</main>
		)
		const padding = () => document.documentElement.style.scrollPaddingBottom
		const set = (name: string, height: number) => {
			const bar = screen.getByRole("group", { name })
			bar.getBoundingClientRect = () => rect(600 - height, 600)
			bar.style.position = "sticky"
		}
		// A route change mounts the next page's bar before the last one leaves.
		const { rerender } = renderWithProviders(<Two first second={false} />)
		set("First", 64)
		await scroll()
		rerender(<Two first second />)
		set("Second", 100)
		await scroll()
		expect(padding()).toBe("100px")
		rerender(<Two first={false} second />)
		expect(padding()).toBe("100px")
		rerender(<Two first={false} second={false} />)
		expect(padding()).toBe("")
	})

	describe("clearing bottom toasts", () => {
		const clear = () => document.documentElement.style.getPropertyValue("--sable-toast-clear")

		it("claims its height plus what it stands on, and lets go when it unmounts", async () => {
			const { unmount } = renderWithProviders(<Page />)
			const bar = screen.getByRole("group")
			place(screen.getByTestId("content"), bar, { end: 900, top: 480 })
			// The BottomNav it stands on, as the browser resolves the class.
			bar.style.bottom = "56px"
			await scroll()
			expect(clear()).toBe("120px")
			unmount()
			expect(clear()).toBe("")
		})

		it("claims nothing in flow, and lets go when it stops being pinned", async () => {
			renderWithProviders(<Page staticFrom="lg" />)
			const bar = screen.getByRole("group")
			place(screen.getByTestId("content"), bar, { end: 900, top: 536 })
			await scroll()
			expect(clear()).toBe("64px")
			bar.style.position = "static"
			await scroll()
			expect(clear()).toBe("")
		})

		it("counts a nested scroller only where it ends at the foot of the window", async () => {
			vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(800)
			renderWithProviders(
				<div data-testid="scroller" style={{ overflowY: "auto" }}>
					<Page />
				</div>,
			)
			place(screen.getByTestId("content"), screen.getByRole("group"), { end: 900, top: 600 })
			const scroller = screen.getByTestId("scroller")
			scroller.getBoundingClientRect = () => rect(0, 780)
			await scroll()
			expect(clear()).toBe("84px")
			scroller.getBoundingClientRect = () => rect(0, 400)
			await scroll()
			expect(clear()).toBe("")
		})
	})

	describe("where it cannot pin", () => {
		it("says so once, when nothing else shares its parent", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
			renderWithProviders(
				<main>
					<div data-testid="content">Evidence</div>
					<div>
						<ActionBar actions={<Button>Continue</Button>} />
					</div>
				</main>,
			)
			place(screen.getByTestId("content"), screen.getByRole("group"), { end: 2000, top: 2000 })
			await scroll()
			await scroll()
			expect(warn).toHaveBeenCalledOnce()
			expect(warn.mock.calls[0][0]).toContain("cannot pin")
		})

		it("says so in a row of its own in a grid", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
			renderWithProviders(<Page />)
			const bar = screen.getByRole("group")
			place(screen.getByTestId("content"), bar, { end: 1990, top: 2000 })
			await scroll()
			// A section further down the page: it has content to ride over once it is reached.
			expect(warn).not.toHaveBeenCalled()
			if (bar.parentElement) bar.parentElement.style.display = "grid"
			await scroll()
			expect(warn).toHaveBeenCalledOnce()
		})

		it("is silent in the flow", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
			renderWithProviders(<ActionBar staticFrom="lg" actions={<Button>Continue</Button>} />)
			const bar = screen.getByRole("group")
			place(bar, bar, { end: 2064, top: 2000, position: "static" })
			await scroll()
			expect(warn).not.toHaveBeenCalled()
		})
	})

	it("stands on nothing outside the dialog or alert dialog it is in", () => {
		renderWithProviders(<Page />)
		const scoped = screen.getByRole("group").className.split(" ").filter((c) => c.includes("role=dialog"))
		expect(scoped).toHaveLength(4)
		for (const name of scoped) expect(name).toContain("[role=alertdialog]_*")
	})

	it("stands above a BottomNav", () => {
		renderWithProviders(<Page />)
		expect(screen.getByRole("group").className).toContain("[data-sable-bottom-nav]")
	})
})
