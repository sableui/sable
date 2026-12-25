import { CONTRAST_FLOOR, contrastRatio, srgbToLinear } from "@sableui/react/themes"
import pairs from "../generated/text-contrast-pairs.json"
import { useTheme } from "../theme"
import { useLookProbe } from "./apply"

const tokens = [...new Set(pairs.flatMap(({ foreground, surface }) => [foreground, surface]))]

interface Reading {
	foreground: string
	surface: string
	ratio: number
	ink: string
	fill: string
}

function measureLowestPair(probe: HTMLElement): Reading | null {
	const canvas = document.createElement("canvas")
	canvas.width = 2
	canvas.height = pairs.length
	const ctx = canvas.getContext("2d", { colorSpace: "srgb" })
	if (!ctx) return null

	// The shared probe inherits the live artboard colors outside the inspector.
	const style = getComputedStyle(probe)
	const colors: Record<string, string> = {}
	for (const token of tokens) {
		if (!CSS.supports("color", style.getPropertyValue(`--${token}`))) return null
		probe.style.backgroundColor = `var(--${token})`
		colors[token] = style.backgroundColor
	}
	probe.style.backgroundColor = "Canvas"
	ctx.fillStyle = style.backgroundColor
	ctx.fillRect(0, 0, 2, pairs.length)
	ctx.fillStyle = colors.background
	ctx.fillRect(0, 0, 2, pairs.length)

	// The two pixels are the surface and its ink. Floating focus paints a
	// gradient over the control's floating material, which can itself be tinted.
	for (const [row, { surface, foreground }] of pairs.entries()) {
		if (surface === "floating-focus") {
			ctx.fillStyle = colors.floating
			ctx.fillRect(0, row, 2, 1)
		}
		if (surface !== "background") {
			ctx.fillStyle = colors[surface]
			ctx.fillRect(0, row, 2, 1)
		}
		ctx.fillStyle = colors[foreground]
		ctx.fillRect(1, row, 1, 1)
	}

	const pixels = ctx.getImageData(0, 0, 2, pairs.length).data
	function pixel(offset: number): [number, number, number] {
		return [pixels[offset]!, pixels[offset + 1]!, pixels[offset + 2]!]
	}
	function linear([r, g, b]: [number, number, number]): [number, number, number] {
		return [srgbToLinear(r / 255), srgbToLinear(g / 255), srgbToLinear(b / 255)]
	}
	let lowest: Reading | null = null
	for (const [row, pair] of pairs.entries()) {
		const fill = pixel(row * 8)
		const ink = pixel(row * 8 + 4)
		const ratio = contrastRatio(linear(ink), linear(fill))
		if (!lowest || ratio < lowest.ratio) {
			lowest = { ...pair, ratio, ink: `rgb(${ink.join(" ")})`, fill: `rgb(${fill.join(" ")})` }
		}
	}
	return lowest
}

export function ContrastPreview() {
	const { themeId, mode, presets } = useTheme()
	const reading = useLookProbe(measureLowestPair, [themeId, mode, presets])

	return (
		<figure aria-label="Lowest text contrast" className="grid gap-2 rounded-sm sable-well p-3">
			<figcaption className="flex items-baseline justify-between gap-2">
				<span className="text-ui-md">Lowest text contrast</span>
				{reading && <span className="text-ui-num">{(Math.floor(reading.ratio * 100) / 100).toFixed(2)}:1</span>}
			</figcaption>
			{reading ? (
				<>
					<p aria-hidden="true" className="rounded-sm px-3 py-2 text-ui-body" style={{ color: reading.ink, backgroundColor: reading.fill }}>
						Sample text
					</p>
					<p className="break-words text-ui-body">{reading.foreground} on {reading.surface}</p>
					<p className="text-ui-micro text-muted-foreground">
						{reading.ratio >= CONTRAST_FLOOR ? "Meets" : "Below"} {CONTRAST_FLOOR}:1 for normal text
					</p>
				</>
			) : <p className="text-ui-micro text-muted-foreground">Text contrast unavailable.</p>}
		</figure>
	)
}
