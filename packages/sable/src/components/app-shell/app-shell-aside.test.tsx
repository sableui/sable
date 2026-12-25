import userEvent from "@testing-library/user-event"
import { createRef } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, fireEvent, renderWithProviders, screen } from "../../test/render"
import { AppShell } from "./app-shell"
import { AppShellAside } from "./app-shell-aside"

const viewport = (narrow: boolean) =>
	vi.stubGlobal("matchMedia", (query: string) => ({
		matches: narrow && query.includes("80rem"),
		media: query,
		addEventListener() {},
		removeEventListener() {},
	}))

afterEach(() => vi.unstubAllGlobals())

function Shell({ open = true, onOpenChange = () => {} }: { open?: boolean; onOpenChange?: (open: boolean) => void }) {
	return (
		<AppShell
			aside={
				<AppShellAside open={open} onOpenChange={onOpenChange} title="Queue">
					<p>next up</p>
				</AppShellAside>
			}
		>
			page
		</AppShell>
	)
}

describe("AppShellAside", () => {
	it("docks beside main, named by its heading, and closes", async () => {
		viewport(false)
		const onOpenChange = vi.fn()
		const { rerender } = renderWithProviders(<Shell onOpenChange={onOpenChange} />)
		const aside = screen.getByRole("complementary", { name: "Queue" })
		expect(aside.previousElementSibling).toBe(screen.getByRole("main"))
		expect(screen.queryByRole("dialog")).toBeNull()
		await userEvent.click(screen.getByRole("button", { name: "Close" }))
		expect(onOpenChange).toHaveBeenCalledWith(false)
		rerender(<Shell open={false} />)
		expect(screen.queryByRole("complementary")).toBeNull()
	})

	it("closes instead of turning into a modal when the window narrows", () => {
		let narrow = false
		const listeners = new Set<() => void>()
		vi.stubGlobal("matchMedia", (query: string) => ({
			get matches() {
				return narrow && query.includes("80rem")
			},
			media: query,
			addEventListener: (_: string, listener: () => void) => listeners.add(listener),
			removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
		}))
		const onOpenChange = vi.fn()
		renderWithProviders(<Shell onOpenChange={onOpenChange} />)
		expect(onOpenChange).not.toHaveBeenCalled()
		narrow = true
		act(() => {
			for (const listener of [...listeners]) listener()
		})
		expect(onOpenChange).toHaveBeenCalledWith(false)
	})

	it("is a sheet below its breakpoint", async () => {
		viewport(true)
		renderWithProviders(<Shell />)
		expect(await screen.findByRole("dialog", { name: "Queue" })).toHaveTextContent("next up")
		expect(screen.queryByRole("complementary")).toBeNull()
	})

	it.each([
		["docked", false, "region"],
		["a sheet", true, "dialog"],
	])("passes its attributes to the panel when %s", async (_, narrow, role) => {
		viewport(narrow)
		const ref = createRef<HTMLElement>()
		const onKeyDown = vi.fn()
		renderWithProviders(
			<AppShellAside open onOpenChange={() => {}} title="Queue" ref={ref} id="queue" role="region" className="bg-muted" style={{ zIndex: 7 }} onKeyDown={onKeyDown} />,
		)
		const panel = await screen.findByRole(role, { name: "Queue" })
		expect(ref.current).toBe(panel)
		expect(panel).toHaveAttribute("id", "queue")
		expect(panel).toHaveAttribute("data-slot", "app-shell-aside")
		expect(panel).toHaveClass("bg-muted")
		expect(panel).toHaveStyle({ zIndex: 7 })
		fireEvent.keyDown(panel, { key: "j" })
		expect(onKeyDown).toHaveBeenCalledOnce()
	})
})
