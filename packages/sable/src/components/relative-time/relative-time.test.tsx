import { fr } from "date-fns/locale"
import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { TooltipProvider } from "../tooltip"
import { RelativeTime } from "./relative-time"

describe("RelativeTime", () => {
	it("is a keyboard-focusable <time> that inherits its type size", () => {
		const { container } = render(
			<TooltipProvider>
				<RelativeTime date="2025-04-29T16:05:12Z" />
			</TooltipProvider>,
		)
		const time = container.querySelector("time") as HTMLElement
		expect(time).toHaveAttribute("datetime", "2025-04-29T16:05:12.000Z")
		// The tooltip opens on focus, so the absolute time needs a focus stop.
		expect(time).toHaveAttribute("tabindex", "0")
		expect(time.className).not.toMatch(/\btext-body-/)
	})
})

describe("RelativeTime input and reference", () => {
	it("renders an unparseable date as its own text instead of throwing", () => {
		const { container } = render(
			<TooltipProvider>
				<RelativeTime date="not a date" className="meta" />
			</TooltipProvider>,
		)
		const time = container.querySelector("time") as HTMLElement
		expect(time).toHaveTextContent("not a date")
		expect(time).not.toHaveAttribute("datetime")
		expect(time).not.toHaveAttribute("tabindex")
		expect(time).toHaveClass("meta")
	})

	it("measures from now when given one, so server and client agree", () => {
		const { container } = render(
			<TooltipProvider>
				<RelativeTime date="2025-04-29T16:00:00Z" now={new Date("2025-04-29T16:03:00Z")} />
			</TooltipProvider>,
		)
		const time = container.querySelector("time") as HTMLElement
		expect(time).toHaveTextContent("3 minutes ago")
	})

	it("speaks the locale it is given", () => {
		const { container } = render(
			<TooltipProvider>
				<RelativeTime date="2025-04-29T16:00:00Z" now={new Date("2025-04-29T16:03:00Z")} locale={fr} />
			</TooltipProvider>,
		)
		expect(container.querySelector("time")).toHaveTextContent("il y a 3 minutes")
	})

	it("shortens for a dense row, and still gives a screen reader the long form", () => {
		const now = new Date("2025-04-29T16:00:00Z")
		const short = (offset: number, locale?: typeof fr) => {
			const { container, unmount } = render(
				<TooltipProvider>
					<RelativeTime format="short" date={now.getTime() - offset} now={now} locale={locale} />
				</TooltipProvider>,
			)
			const text = container.querySelector("time [aria-hidden]")?.textContent
			const spoken = container.querySelector("time .sr-only")?.textContent
			unmount()
			return { text, spoken }
		}
		const hour = 3_600_000
		const day = 24 * hour
		expect(short(20_000).text).toBe("now")
		expect(short(5 * 60_000).text).toBe("5m")
		expect(short(20 * hour)).toEqual({ text: "20h", spoken: "about 20 hours ago" })
		expect(short(3 * day).text).toBe("3d")
		expect(short(15 * day).text).toBe("2w")
		// Never "4m", which is four minutes.
		expect(short(125 * day).text).toBe("4mo")
		expect(short(800 * day).text).toBe("2y")
		expect(short(-3 * day).text).toBe("in 3d")
		expect(short(20 * hour, fr).text).toMatch(/^20\s?h$/)
	})

	it("renders nothing for a missing date, not the epoch or the word undefined", () => {
		const { container } = render(
			<TooltipProvider>
				<RelativeTime date={null} />
				<RelativeTime date={undefined} />
			</TooltipProvider>,
		)
		expect(container.querySelector("time")).toBeNull()
		expect(container).toHaveTextContent("")
	})
})
