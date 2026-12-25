import { readFileSync } from "node:fs"
import { join } from "node:path"
import { waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Dialog, DialogContent, DialogTitle, Sheet, SheetContent, SheetTitle } from "../index"
import { renderWithProviders } from "../test/render"

const root = document.documentElement
const Both = ({ dialog, sheet, side = "right" }: { dialog: boolean; sheet: boolean; side?: "left" | "right" }) => (
	<>
		{sheet ? <Sheet open><SheetContent side={side}><SheetTitle>Queue</SheetTitle></SheetContent></Sheet> : null}
		{dialog ? <Dialog open><DialogContent><DialogTitle>Rename</DialogTitle></DialogContent></Dialog> : null}
	</>
)

describe("root marks", () => {
	it("mark <html> while a scrim or side sheet is mounted, until the last one goes", () => {
		const { rerender } = renderWithProviders(<Both dialog sheet />)
		expect(root).toHaveAttribute("data-sable-scrim-open")
		expect(root).toHaveAttribute("data-sable-sheet-open-right")
		rerender(<Both dialog={false} sheet />)
		expect(root).toHaveAttribute("data-sable-scrim-open")
		rerender(<Both dialog={false} sheet side="left" />)
		expect(root).not.toHaveAttribute("data-sable-sheet-open-right")
		expect(root).toHaveAttribute("data-sable-sheet-open-left")
		rerender(<Both dialog={false} sheet={false} />)
		expect(root).not.toHaveAttribute("data-sable-scrim-open")
		expect(root).not.toHaveAttribute("data-sable-sheet-open-left")
	})

	it("leave <html> alone while a kept-mounted dialog is closed", async () => {
		const Kept = ({ open }: { open: boolean }) => (
			<Dialog open={open}><DialogContent keepMounted><DialogTitle>Rename</DialogTitle></DialogContent></Dialog>
		)
		const { rerender } = renderWithProviders(<Kept open={false} />)
		expect(document.querySelector("[data-sable-scrim]")).not.toBeNull()
		expect(root).not.toHaveAttribute("data-sable-scrim-open")
		rerender(<Kept open />)
		await waitFor(() => expect(root).toHaveAttribute("data-sable-scrim-open"))
		rerender(<Kept open={false} />)
		await waitFor(() => expect(root).not.toHaveAttribute("data-sable-scrim-open"))
	})

	it("are why no rule in the stylesheet styles the root by what is inside it", () => {
		// Its subject would be <html>, so every element added or removed anywhere
		// re-resolves every inherited token. `:root:has(…) .toast` is fine.
		const css = readFileSync(join(__dirname, "../styles.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
		const selectors = [...css.matchAll(/([^{};]+)\{/g)].flatMap((m) => m[1].split(/,(?![^(]*\))/)).map((s) => s.trim())
		expect(selectors.filter((s) => /^(html|:root)\S*:has\(/.test(s) && !/\)\s+[^\s)]/.test(s))).toEqual([])
	})
})
