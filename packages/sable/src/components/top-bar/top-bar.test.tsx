import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { AppHeader } from "../app-header"
import { AppShell } from "../app-shell"
import { Sidebar, SidebarItem, SidebarNav } from "../sidebar"
import { TopBar, TopBarBrand, TopBarLink, TopBarNav } from "./top-bar"

const nav = (
	<TopBarNav>
		<TopBarLink href="/" active>
			Home
		</TopBarLink>
		<TopBarLink href="/payments">Payments</TopBarLink>
	</TopBarNav>
)

describe("TopBar", () => {
	it("renders a banner with its slots in reading order", () => {
		render(
			<TopBar
				brand={<TopBarBrand label="Ledger" render={<a href="/" />} />}
				nav={nav}
				search={<button type="button">Search</button>}
				actions={<button type="button">Account</button>}
			/>,
		)
		const bar = screen.getByRole("banner")
		const stops = [...bar.querySelectorAll("a, button")].map((el) => el.textContent)
		expect(stops).toEqual(["Ledger", "Home", "Payments", "Search", "Account"])
	})

	it("shows from lg by default, and at every width with visibility=always", () => {
		const { rerender } = render(<TopBar nav={nav} />)
		expect(screen.getByRole("banner")).toHaveClass("hidden", "lg:block", "sticky")
		rerender(<TopBar nav={nav} visibility="always" />)
		expect(screen.getByRole("banner")).not.toHaveClass("hidden")
		// The destinations stay a desktop part: BottomNav carries them on a phone.
		expect(screen.getByRole("navigation").parentElement).toHaveClass("hidden", "lg:flex")
	})

	it("scopes the ink surface to the dark theme and never points a token at itself", () => {
		const { rerender } = render(<TopBar surface="ink" nav={nav} />)
		expect(screen.getByRole("banner")).toHaveClass("dark", "bg-background")

		// The brand swap reads primary on the header and re-points it a level down;
		// both on one element would be a cycle, which resolves to nothing.
		rerender(<TopBar surface="brand" nav={nav} />)
		const bar = screen.getByRole("banner")
		expect(bar).toHaveClass("bg-primary", "[--top-bar:var(--primary)]")
		expect(bar.className).not.toContain("[--primary:")
		expect(bar.firstElementChild).toHaveClass("[--primary:var(--top-bar-ink)]")
	})

	it("draws the hairline unless divided is false", () => {
		const { rerender } = render(<TopBar />)
		expect(screen.getByRole("banner").firstElementChild).toHaveClass("border-b")
		rerender(<TopBar divided={false} />)
		expect(screen.getByRole("banner").firstElementChild).not.toHaveClass("border-b")
	})
})

describe("TopBarNav and TopBarLink", () => {
	it("names the landmark and marks only the current link", () => {
		render(nav)
		const landmark = screen.getByRole("navigation", { name: "Primary" })
		expect(within(landmark).getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page")
		expect(within(landmark).getByRole("link", { name: "Payments" })).not.toHaveAttribute("aria-current")
	})

	it("takes another landmark name", () => {
		render(<TopBarNav aria-label="Areas" />)
		expect(screen.getByRole("navigation", { name: "Areas" })).toBeInTheDocument()
	})

	it("keeps the current state on a router link passed through render", () => {
		render(
			<TopBarLink active render={<a href="/cards" data-router="" />}>
				Cards
			</TopBarLink>,
		)
		const link = screen.getByRole("link", { name: "Cards" })
		expect(link).toHaveAttribute("data-router")
		expect(link).toHaveAttribute("href", "/cards")
		expect(link).toHaveAttribute("aria-current", "page")
	})
})

describe("TopBar in AppShell", () => {
	it("sits after the skip link, beside an AppHeader, and the sidebar clears its height", () => {
		const { container } = render(
			<AppShell
				header={
					<>
						<TopBar nav={nav} />
						<AppHeader title="Ledger" />
					</>
				}
				sidebar={
					<Sidebar>
						<SidebarNav aria-label="Pages">
							<SidebarItem label="Invoices" active />
						</SidebarNav>
					</Sidebar>
				}
			>
				content
			</AppShell>,
		)
		const shell = container.firstElementChild as HTMLElement
		const bar = container.querySelector("[data-top-bar]") as HTMLElement
		const skip = screen.getByRole("link", { name: /skip to content/i })
		expect(skip.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

		// The shell's has() rule matches a direct child only.
		expect(bar.parentElement).toBe(shell)
		expect(shell.className).toContain("lg:has-[>[data-top-bar]]:[--top-bar-height:")
		const rail = container.querySelector("aside") as HTMLElement
		expect(rail).toHaveClass("lg:top-[var(--top-bar-height,0px)]")
		expect(rail.className).toContain("-var(--top-bar-height,0px))]")
		expect(screen.getByRole("main")).toHaveClass("scroll-mt-(--top-bar-height)")
	})
})
