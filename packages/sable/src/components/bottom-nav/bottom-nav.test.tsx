import type { ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { renderWithProviders, screen } from "../../test/render"
import { NotificationBadge } from "../notification-badge"
import { BottomNav, BottomNavItem } from "./bottom-nav"

function badgeOf(badge: ReactNode) {
	renderWithProviders(
		<BottomNav>
			<BottomNavItem icon={<svg />} label="Payments, 2 waiting" badge={badge} />
		</BottomNav>,
	)
	return screen.getByRole("button", { name: "Payments, 2 waiting" }).querySelector("[data-slot=bottom-nav-badge]") as HTMLElement
}

describe("BottomNavItem badge", () => {
	it("starts at the icon's end corner, so it mirrors and leaves the glyph clear", () => {
		const slot = badgeOf(<NotificationBadge count={2} />)
		expect(slot).toHaveClass("start-full", "-ms-1.5", "ring-background", "empty:hidden")
		expect(slot.className).not.toMatch(/(^|\s)-?(right|left)-/)
	})

	it("takes the small count unless the caller sets a size", () => {
		expect(badgeOf(<NotificationBadge count={2} />).firstChild).toHaveClass("[--pill-height:--spacing(4)]")
	})

	it("keeps a size the caller sets", () => {
		expect(badgeOf(<NotificationBadge count={2} size="lg" />).firstChild).toHaveClass("[--pill-height:--spacing(5)]")
	})
})
