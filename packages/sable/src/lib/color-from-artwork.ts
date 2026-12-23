/** Side of the square the image is sampled at: enough for a dominant colour, cheap to read. */
const SIZE = 32

async function load(source: HTMLImageElement | string): Promise<HTMLImageElement> {
	const image = typeof source === "string" ? new Image() : source
	if (typeof source === "string") {
		// Without this a cross-origin image draws but cannot be read back.
		image.crossOrigin = "anonymous"
		image.src = source
	}
	if (!image.complete || !image.naturalWidth) await image.decode()
	return image
}

/**
 * The colour that carries an image, as `#rrggbb` for `<ColorScope seed>`.
 *
 * Resolves to null, and never rejects, when there is nothing to read: on a
 * server, when the image fails to load, or when it comes from another origin
 * that does not allow reading it (no CORS header). ColorScope takes null as "no
 * colour yet" and keeps the theme.
 *
 * Prefer a colour the source already supplies. Apple Music sends
 * `artwork.bgColor` with every cover: it is there on the first render, needs no
 * CORS, and was picked for that image.
 */
export async function colorFromArtwork(source: HTMLImageElement | string): Promise<string | null> {
	if (typeof document === "undefined") return null
	try {
		const image = await load(source)
		const canvas = document.createElement("canvas")
		canvas.width = canvas.height = SIZE
		const context = canvas.getContext("2d", { willReadFrequently: true })
		if (!context) return null
		context.drawImage(image, 0, 0, SIZE, SIZE)
		const { data } = context.getImageData(0, 0, SIZE, SIZE)

		// Twelve hues, plus dark, mid and light greys. A pixel counts for more the
		// more colour it has, so a cover that is half red and half black is red,
		// and a white cover with a small red logo is still white.
		const bins = Array.from({ length: 15 }, () => ({ score: 0, n: 0, r: 0, g: 0, b: 0 }))
		for (let i = 0; i < data.length; i += 4) {
			if (data[i + 3] < 128) continue
			const [r, g, b] = [data[i], data[i + 1], data[i + 2]]
			const max = Math.max(r, g, b)
			const spread = max - Math.min(r, g, b)
			let bin = 12 + Math.min(2, Math.floor(max / 86))
			if (spread > 24) {
				const sector = max === r ? (g - b) / spread + 6 : max === g ? (b - r) / spread + 2 : (r - g) / spread + 4
				bin = Math.round(sector * 2) % 12
			}
			const into = bins[bin]
			into.score += 0.2 + spread / 255
			into.n++
			into.r += r
			into.g += g
			into.b += b
		}
		const top = bins.reduce((best, bin) => (bin.score > best.score ? bin : best))
		if (!top.n) return null
		return `#${[top.r, top.g, top.b].map((sum) => Math.round(sum / top.n).toString(16).padStart(2, "0")).join("")}`
	} catch {
		return null
	}
}
