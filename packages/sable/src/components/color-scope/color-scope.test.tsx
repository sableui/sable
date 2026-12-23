import { readFileSync } from "node:fs"
import { join } from "node:path"
import { act, type CSSProperties } from "react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { colorFromArtwork } from "../../lib/color-from-artwork"
import { COLOR_SCOPE_EASED, deriveColorScope } from "../../lib/color-scope"
import { renderWithProviders, screen, waitFor } from "../../test/render"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu"
import { Sheet, SheetContent, SheetTitle } from "../sheet"
import { ToastProvider, ToastViewport } from "../toast"
import { ColorScope } from "./color-scope"

const RED = "#a3182a"
const PALE = "#ffd6e0"
const expected = (seed: string, options = {}) => deriveColorScope(seed, options)!
/** The ground an element carries, following the one level of indirection. */
const groundOf = (el: HTMLElement) => el.style.getPropertyValue("--scope-background")
const portalOf = (el: HTMLElement) => el.closest("[data-base-ui-portal]") as HTMLElement

afterEach(() => vi.restoreAllMocks())

describe("ColorScope", () => {
	it("writes the scope's tokens, mode class and color-scheme on its element", () => {
		renderWithProviders(<ColorScope seed={PALE} strength="flood" data-testid="scope" />)
		const el = screen.getByTestId("scope")
		expect(groundOf(el)).toBe(expected(PALE, { strength: "flood" }).tokens.background)
		expect(el.style.getPropertyValue("--background")).toBe("var(--scope-background)")
		expect(el).toHaveClass("light", "bg-background", "text-foreground")
		expect(el.style.colorScheme).toBe("light")
		expect(el).toHaveAttribute("data-color-scope", "flood")
	})

	it("goes onto the caller's element through render, and keeps its style", () => {
		renderWithProviders(<ColorScope seed={RED} render={<main />} style={{ minHeight: 10 }} />)
		const el = screen.getByRole("main")
		expect(el).toHaveClass("dark")
		expect(el.style.minHeight).toBe("10px")
	})

	it("leaves the theme alone without a seed", () => {
		renderWithProviders(<ColorScope seed={null} data-testid="scope" />)
		const el = screen.getByTestId("scope")
		expect(el).not.toHaveAttribute("data-color-scope")
		expect(el).not.toHaveClass("dark")
		expect(el.style.getPropertyValue("--background")).toBe("")
		// Where the first seed eases in from.
		expect(el.style.getPropertyValue("--scope-background")).toBe("var(--background)")
	})

	it("nests: the inner scope has its own colours and mode", () => {
		renderWithProviders(
			<ColorScope seed={RED} data-testid="outer">
				<ColorScope seed={PALE} data-testid="inner" />
			</ColorScope>,
		)
		expect(screen.getByTestId("outer")).toHaveClass("dark")
		expect(screen.getByTestId("inner")).toHaveClass("light")
		expect(groundOf(screen.getByTestId("inner"))).toBe(expected(PALE).tokens.background)
	})

	it("renders its colours on the server", () => {
		const html = renderToString(<ColorScope seed={RED}>Album</ColorScope>)
		expect(html).toContain(`--scope-background:${expected(RED).tokens.background}`)
		expect(html).toContain('data-color-scope="ambient"')
	})
})

describe("popups opened inside carry the scope", () => {
	const menu = (
		<Menu defaultOpen>
			<MenuTrigger>More</MenuTrigger>
			<MenuContent>
				<MenuItem>Add to library</MenuItem>
			</MenuContent>
		</Menu>
	)

	it("Menu", () => {
		renderWithProviders(<ColorScope seed={RED} strength="flood">{menu}</ColorScope>)
		const root = portalOf(screen.getByRole("menu"))
		expect(groundOf(root)).toBe(expected(RED, { strength: "flood" }).tokens.background)
		expect(root.style.getPropertyValue("--popover")).toBe("var(--scope-popover)")
		expect(root).toHaveClass("dark")
		expect(root).toHaveAttribute("data-color-scope", "flood")
	})

	it("Sheet, following the seed while it is open and letting go when it is cleared", async () => {
		const ui = (seed: string | null) => (
			<ColorScope seed={seed}>
				<Sheet defaultOpen>
					<SheetContent>
						<SheetTitle>Up next</SheetTitle>
					</SheetContent>
				</Sheet>
			</ColorScope>
		)
		const { rerender } = renderWithProviders(ui(RED))
		const root = portalOf(screen.getByText("Up next"))
		expect(groundOf(root)).toBe(expected(RED).tokens.background)
		// Opens in its colours at once; only a later seed eases.
		expect(root.style.transitionProperty).toBe("none")
		await act(async () => rerender(ui(PALE)))
		await waitFor(() => expect(groundOf(root)).toBe(expected(PALE).tokens.background))
		expect(root).toHaveClass("light")
		expect(root).not.toHaveClass("dark")
		expect(root.style.transitionProperty).toBe("")
		await act(async () => rerender(ui(null)))
		await waitFor(() => expect(root).not.toHaveAttribute("data-color-scope"))
		expect(root.style.getPropertyValue("--background")).toBe("")
		expect(root).not.toHaveClass("light")
	})

	it("takes the nearest scope, and passes it to a menu inside a sheet", () => {
		renderWithProviders(
			<ColorScope seed={RED}>
				<ColorScope seed={PALE}>
					<Sheet defaultOpen>
						<SheetContent>
							<SheetTitle>Up next</SheetTitle>
							{menu}
						</SheetContent>
					</Sheet>
				</ColorScope>
			</ColorScope>,
		)
		expect(groundOf(portalOf(screen.getByRole("menu", { hidden: true })))).toBe(expected(PALE).tokens.background)
	})

	it("follows a scope that gets its first seed after the popup opened, easing from the theme", async () => {
		const ui = (seed: string | null) => <ColorScope seed={seed}>{menu}</ColorScope>
		const { rerender } = renderWithProviders(ui(null))
		const root = portalOf(screen.getByRole("menu"))
		expect(root).not.toHaveAttribute("data-color-scope")
		expect(root.style.getPropertyValue("--background")).toBe("")
		expect(groundOf(root)).toBe("var(--background)")
		await act(async () => rerender(ui(RED)))
		await waitFor(() => expect(groundOf(root)).toBe(expected(RED).tokens.background))
		expect(root).toHaveClass("dark")
		expect(root).toHaveAttribute("data-color-scope", "ambient")
		expect(root.style.transitionProperty).toBe("")
	})

	it("Toast region, mounted before the scope has a seed", async () => {
		const ui = (seed: string | null) => (
			<ColorScope seed={seed}>
				<ToastProvider>
					<ToastViewport data-testid="toasts" />
				</ToastProvider>
			</ColorScope>
		)
		const { rerender } = renderWithProviders(ui(null))
		const root = portalOf(screen.getByTestId("toasts"))
		await act(async () => rerender(ui(PALE)))
		await waitFor(() => expect(groundOf(root)).toBe(expected(PALE).tokens.background))
		expect(root).toHaveClass("light")
	})

	it("falls back to the scope around it when the nearer one has no seed", async () => {
		const ui = (inner: string | null, outer: string | null) => (
			<ColorScope seed={outer}>
				<ColorScope seed={inner}>{menu}</ColorScope>
			</ColorScope>
		)
		const { rerender } = renderWithProviders(ui(null, RED))
		const root = portalOf(screen.getByRole("menu"))
		expect(groundOf(root)).toBe(expected(RED).tokens.background)
		await act(async () => rerender(ui(PALE, RED)))
		await waitFor(() => expect(groundOf(root)).toBe(expected(PALE).tokens.background))
		await act(async () => rerender(ui(null, RED)))
		await waitFor(() => expect(groundOf(root)).toBe(expected(RED).tokens.background))
		expect(root).toHaveClass("dark")
		expect(root).not.toHaveClass("light")
		await act(async () => rerender(ui(null, PALE)))
		await waitFor(() => expect(groundOf(root)).toBe(expected(PALE).tokens.background))
	})

	it("carries an app token set on the scope for this item", () => {
		renderWithProviders(<ColorScope seed={RED} style={{ "--app-deck-label": "var(--tone-1)" } as CSSProperties}>{menu}</ColorScope>)
		expect(portalOf(screen.getByRole("menu")).style.getPropertyValue("--app-deck-label")).toBe("var(--tone-1)")
	})

	it("gives way to a theme set inside the scope", () => {
		renderWithProviders(
			<ColorScope seed={RED}>
				<div data-sable-theme="ember" className="light">{menu}</div>
			</ColorScope>,
		)
		const root = portalOf(screen.getByRole("menu"))
		expect(root).toHaveAttribute("data-sable-theme", "ember")
		expect(root).not.toHaveAttribute("data-color-scope")
		expect(groundOf(root)).toBe("")
	})

	it("gives way to it from before the seed too", async () => {
		const ui = (seed: string | null) => (
			<ColorScope seed={seed}>
				<div data-sable-theme="ember" className="light">{menu}</div>
			</ColorScope>
		)
		const { rerender } = renderWithProviders(ui(null))
		await act(async () => rerender(ui(RED)))
		expect(portalOf(screen.getByRole("menu"))).not.toHaveAttribute("data-color-scope")
	})
})

describe("easing between seeds", () => {
	const css = readFileSync(join(__dirname, "../../styles.css"), "utf8")

	it("registers and transitions exactly the eased values", () => {
		const registered = [...css.matchAll(/@property --scope-([\w-]+)/g)].map((m) => m[1])
		const rule = css.match(/\[data-color-scope\] \{\s*transition-property: ([^;]+);([^}]*)\}/)!
		expect(registered).toEqual([...COLOR_SCOPE_EASED])
		expect(rule[1].split(", ")).toEqual(COLOR_SCOPE_EASED.map((name) => `--scope-${name}`))
		// The motion token is what reduced motion and motion="off" set to 0.
		expect(rule[2]).toContain("transition-duration: var(--motion-duration-slower)")
	})
})

describe("colorFromArtwork", () => {
	const image = () => {
		const el = document.createElement("img")
		Object.defineProperties(el, { complete: { value: true }, naturalWidth: { value: 300 } })
		return el
	}
	const canvasReturning = (pixels: number[] | Error) =>
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
			drawImage: () => {},
			getImageData: () => {
				if (pixels instanceof Error) throw pixels
				return { data: Uint8ClampedArray.from(pixels) }
			},
		} as unknown as null)

	it("returns null when the image taints the canvas", async () => {
		canvasReturning(new DOMException("tainted", "SecurityError"))
		await expect(colorFromArtwork(image())).resolves.toBeNull()
	})

	it("returns null when there is no canvas, or the image cannot load", async () => {
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)
		await expect(colorFromArtwork(image())).resolves.toBeNull()
		// jsdom has no Image.decode, which rejects the way a broken URL does.
		await expect(colorFromArtwork("https://example.com/missing.jpg")).resolves.toBeNull()
	})

	it("returns null for a fully transparent image", async () => {
		canvasReturning([255, 0, 0, 0])
		await expect(colorFromArtwork(image())).resolves.toBeNull()
	})

	it("prefers the colour over black, and white over a small logo", async () => {
		const [red, black, white] = [[200, 20, 30, 255], [0, 0, 0, 255], [255, 255, 255, 255]]
		canvasReturning([...red, ...red, ...black, ...black, ...black])
		await expect(colorFromArtwork(image())).resolves.toBe("#c8141e")
		canvasReturning([...red, ...Array.from({ length: 20 }, () => white).flat()])
		await expect(colorFromArtwork(image())).resolves.toBe("#ffffff")
	})
})
