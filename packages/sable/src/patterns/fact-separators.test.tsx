import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { renderWithProviders, screen } from "../test/render"
import { FeedPage } from "./feed-page"
import { ListDetailPage } from "./list-detail-page"

const src = join(import.meta.dirname, "..")
const files = (dir: string) =>
	(readdirSync(join(src, dir), { recursive: true }) as string[])
		.filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
		.map((file) => join(dir, file))

describe("facts side by side", () => {
	it("are set apart by space, never by a dot or a pipe typed between them", () => {
		const joined = [...files("patterns"), ...files("blocks"), ...files("components")].flatMap((file) =>
			readFileSync(join(src, file), "utf8")
				.split("\n")
				.map((line, index) => ({ line: line.trim(), at: `${file}:${index + 1}` }))
				// A spaced middot, bullet or pipe inside a string or JSX text.
				.filter(({ line }) => !/^(\*|\/\/|\/\*)/.test(line) && (/\S [·•] \S/.test(line) || /["'`] [·•|] ["'`]/.test(line)))
				.filter(({ line }) => !/" \| "|' \| '/.test(line) || /[·•]/.test(line))
				.map(({ at, line }) => `${at} ${line}`),
		)
		expect(joined).toEqual([])
	})

	it("keep a space between them for a screen reader", () => {
		const { unmount } = renderWithProviders(<ListDetailPage />)
		expect(screen.getByText(/^\d+ of 10 seats used$/).closest("p")?.textContent).toMatch(/^\d+ members? \d+ pending invites? \d+ of 10 seats used$/)
		unmount()
		renderWithProviders(<FeedPage />)
		expect(screen.getAllByText("@ada")[0].parentElement?.textContent).toBe("@ada 2h")
	})
})
