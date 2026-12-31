#!/usr/bin/env node
/** Preview local material before choosing a layout. The browser gets file bytes
 * and plain text, never an app URL. No server, upload or edits to the originals. */
import { createHash } from "node:crypto"
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { extname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "./cli-args.mjs"
import { openBrowser } from "./design-inspect.mjs"

const TYPES = {
	".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
	".avif": "image/avif", ".svg": "image/svg+xml", ".gif": "image/gif",
	".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf",
}
const bad = (message) => Object.assign(new Error(message), { code: "ERR_ASSETS" })
const portable = (path) => path.replaceAll("\\", "/")
const MIB = 1024 * 1024

export function assetOptions(argv) {
	const { flags, positional } = parseArgs(argv, {
		values: ["--frames", "--keep", "--text-box", "--ink", "--sample", "--out"],
		switches: ["--json", "--list"],
	})
	if (positional.length !== 1) throw bad("Give one local image, font or folder.")
	const box = (flag) => {
		if (!flags.has(flag)) return null
		const parts = flags.get(flag).split(",")
		const values = parts.map(Number)
		if (parts.length !== 4 || parts.some((s) => !s.trim()) || !values.every((v) => v >= 0 && v <= 100) || values[0] >= values[2] || values[1] >= values[3])
			throw bad(`${flag} takes left,top,right,bottom as percentages from 0 to 100. Give the two opposite corners in order.`)
		return values
	}
	const frames = (flags.get("--frames") ?? "1280x600,768x512,390x520").split(",").map((part) => {
		const match = /^(\d+)x(\d+)$/.exec(part.trim())
		if (!match || !match.slice(1).every((n) => +n >= 16 && +n <= 2560)) throw bad("--frames takes sizes from 16 to 2560px, for example 1280x600,390x520.")
		return { width: +match[1], height: +match[2] }
	})
	if (frames.length > 4) throw bad("Choose up to four frames, or run a second set.")
	const ink = flags.get("--ink")?.replace(/^#/, "")
	if (ink !== undefined && (!/^[a-f\d]{6}$/i.test(ink) || !flags.has("--text-box"))) throw bad("Use --ink RRGGBB with --text-box.")
	const sample = flags.get("--sample") ?? "Orders for Saturday · 12:45 · 3,280"
	if (!sample.trim() || sample.length > 160) throw bad("--sample needs 1 to 160 characters of actual copy.")
	return {
		input: positional[0], frames, sample, keep: box("--keep"), textBox: box("--text-box"),
		ink: ink ? "#" + ink.toLowerCase() : null, out: flags.get("--out") ?? ".sable/captures/assets",
		list: flags.has("--list"), json: flags.has("--json"),
	}
}

function inventory(root, { input, keep, textBox, list }) {
	const path = resolve(root, input)
	const dir = lstatSync(path).isDirectory()
	const files = dir ? readdirSync(path, { withFileTypes: true }).filter((entry) => entry.isFile() && !entry.name.startsWith("."))
		.map((entry) => join(path, entry.name)).filter((file) => TYPES[extname(file).toLowerCase()]).sort() : [path]
	const items = files.map((file) => {
		const mime = TYPES[extname(file).toLowerCase()]
		const stat = lstatSync(file)
		if (!stat.isFile() || !mime) throw bad("Select a regular image or font file. See sable assets --help for formats.")
		return { file: portable(relative(root, file)), mime, bytes: stat.size }
	})
	if (!items.length) throw bad("No supported images or fonts directly inside this folder.")
	if ((keep || textBox) && (items.length !== 1 || !items[0].mime.startsWith("image/"))) throw bad("Choose a single image for --keep or --text-box.")
	const bytes = items.reduce((sum, item) => sum + item.bytes, 0)
	if (!list && (items.length > 16 || bytes > 64 * MIB || items.some((item) => item.bytes > 16 * MIB)))
		throw bad("Preview up to 16 files, 16 MiB each and 64 MiB together. Use --list to choose a smaller set.")
	return { items, bytes }
}

/** For object-fit: cover the position percentage applies to the overflow,
 * not the image width. Keep the requested rectangle inside the visible
 * source window with the smallest shift from center. */
export function planCrop(width, height, frame, keep) {
	const scale = Math.max(frame.width / width, frame.height / height)
	const axis = (visible, start, end) => {
		const overflow = Math.max(0, 100 - visible)
		const offset = end - start > visible ? (start + end - visible) / 2 : Math.max(end - visible, Math.min(start, overflow / 2))
		const position = overflow < 1e-8 ? 50 : Math.max(0, Math.min(100, offset * 100 / overflow))
		return { position, offset: position * overflow / 100, fits: end - start <= visible + 1e-8, centered: start >= overflow / 2 - 1e-8 && end <= 100 - overflow / 2 + 1e-8 }
	}
	const [left, top, right, bottom] = keep ?? [50, 50, 50, 50]
	const x = axis(100 * frame.width / (width * scale), left, right)
	const y = axis(100 * frame.height / (height * scale), top, bottom)
	return {
		...frame, scale, left: x.offset, top: y.offset,
		objectPosition: `${+x.position.toFixed(6)}% ${+y.position.toFixed(6)}%`,
		subject: !keep ? "unmarked" : !x.fits || !y.fits ? "clipped" : x.centered && y.centered ? "centered" : "repositioned",
	}
}

const SHEET = `<!doctype html><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'">
<style>
*{box-sizing:border-box}body{margin:0;background:#f6f6f3;color:#21231f;font:16px/1.4 system-ui;padding:28px 32px}
h1,h2,p,figure{margin:0}h1{font-size:26px;letter-spacing:-.6px}h2{font-size:17px;overflow-wrap:anywhere}
header,section{border-bottom:1px solid #cccfc6;padding-bottom:18px}section{padding:20px 0}
main{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:18px;margin:16px 0 0}
figcaption,p{font-size:14px;color:#53564d}figcaption{margin-top:8px;white-space:pre-line}
.view{height:182px;background:#e7e8e2;display:flex;align-items:center;justify-content:center}
.guide{align-self:center;padding-right:22px}.guide p{margin-top:8px}
canvas{display:block;max-width:100%;max-height:100%}.sample{margin:12px 0;font-size:38px;line-height:1.3;overflow-wrap:anywhere}
.alert{color:#9a3611;font-weight:600}strong{font-weight:600}
</style><body><header><h1>Asset review</h1><p id="key"></p></header>`

/** Runs in an isolated browser page. All labels and sample copy are text nodes. */
async function addAsset(item, data, index, options, crop) {
	const { keep, textBox, ink, sample, frames } = options
	const append = (parent, tag, text, className) => {
		const el = document.createElement(tag)
		if (text) el.textContent = text
		if (className) el.className = className
		parent.append(el)
		return el
	}
	const section = append(document.body, "section")
	append(section, "h2", item.file)
	const meta = append(section, "p", item.bytes.toLocaleString("en-US") + " bytes")
	if (item.mime.startsWith("font/")) {
		const face = await new FontFace("study" + index, 'url("' + data + '")').load()
		document.fonts.add(face)
		const line = append(section, "div", sample, "sample")
		line.id = "sample" + index
		line.style.fontFamily = face.family + ", sans-serif"
		line.dir = "auto"
		await document.fonts.ready
		return { kind: "font", sample }
	}
	const image = new Image()
	image.src = data
	await image.decode()
	const { naturalWidth: width, naturalHeight: height } = image
	if (!width || !height || width * height > 64e6) throw Error("Choose a still with dimensions up to 64 megapixels.")
	meta.textContent = width + " × " + height + " px · " + meta.textContent
	const canvas = (w, h) => {
		const c = document.createElement("canvas")
		c.width = w
		c.height = h
		return c.getContext("2d", { willReadFrequently: true })
	}
	// Read the unmarked frame at its requested size. Never measure the sheet,
	// its outlines or a flattened background through a transparent pixel.
	const linear = Array.from({ length: 256 }, (_, i) => {
		const c = i / 255
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
	})
	const luminance = (r, g, b) => 0.2126 * linear[r] + 0.7152 * linear[g] + 0.0722 * linear[b]
	function contrast(ctx, area) {
		const [x, y, r, b] = area
		const pixels = ctx.getImageData(Math.floor(x), Math.floor(y), Math.ceil(r) - Math.floor(x), Math.ceil(b) - Math.floor(y)).data
		const colors = (ink ? [ink] : ["#000000", "#ffffff"]).map((color) => ({
			color, light: luminance(...color.slice(1).match(/../g).map((hex) => parseInt(hex, 16))), min: 21, below45: 0, below3: 0,
		}))
		let transparent = 0
		for (let i = 0; i < pixels.length; i += 4) {
			if (pixels[i + 3] !== 255) { transparent++; continue }
			const light = luminance(pixels[i], pixels[i + 1], pixels[i + 2])
			for (const value of colors) {
				const ratio = (Math.max(value.light, light) + 0.05) / (Math.min(value.light, light) + 0.05)
				value.min = Math.min(value.min, ratio)
				if (ratio < 4.5) value.below45++
				if (ratio < 3) value.below3++
			}
		}
		const opaque = pixels.length / 4 - transparent
		return { opaque, transparent, inks: colors.map(({ color, min, below45, below3 }) => ({
			color, minimum: opaque ? Math.floor(min * 100) / 100 : null, below45, below3,
		})) }
	}
	function preview(row, ctx, label, subject, area, warn) {
		const figure = append(row, "figure")
		const holder = append(figure, "div", "", "view")
		const scale = Math.min(900 / ctx.canvas.width, 480 / ctx.canvas.height)
		const small = canvas(Math.max(1, Math.round(ctx.canvas.width * scale)), Math.max(1, Math.round(ctx.canvas.height * scale)))
		small.imageSmoothingQuality = "high"
		small.drawImage(ctx.canvas, 0, 0, small.canvas.width, small.canvas.height)
		const outline = ([x, y, right, bottom], color) => {
			small.strokeStyle = color
			small.lineWidth = 5
			small.strokeRect(x * scale, y * scale, (right - x) * scale, (bottom - y) * scale)
		}
		if (subject) outline(subject, "#ffb42e")
		if (area) outline(area, "#27d9f4")
		holder.append(small.canvas)
		append(figure, "figcaption", label, warn ? "alert" : "")
	}
	const row = append(section, "main")
	const originalScale = Math.min(1, 1200 / width, 1200 / height)
	const original = canvas(Math.max(1, Math.round(width * originalScale)), Math.max(1, Math.round(height * originalScale)))
	original.drawImage(image, 0, 0, original.canvas.width, original.canvas.height)
	const rect = (box, w, h) => box?.map((v, i) => v * (i % 2 ? h : w) / 100)
	preview(row, original, "Original", rect(keep, original.canvas.width, original.canvas.height))
	const results = []
	const adjusted = keep && frames.some((frame) => crop(width, height, frame, keep).subject === "repositioned") ? append(section, "main") : null
	if (adjusted) {
		const guide = append(adjusted, "div", "", "guide")
		append(guide, "strong", "Suggested crops")
		append(guide, "p", "Use object-fit: cover with the object-position shown below each frame. Change the frame if the subject still clips.")
	}
	for (const frame of frames) {
		const view = crop(width, height, frame, keep)
		const { scale, left, top } = view
		const ctx = canvas(frame.width, frame.height)
		if (adjusted) {
			const center = crop(width, height, frame)
			ctx.drawImage(image, -center.left * width * scale / 100, -center.top * height * scale / 100, width * scale, height * scale)
			const marks = rect(keep.map((v, i) => v - (i % 2 ? center.top : center.left)), width * scale, height * scale)
			preview(row, ctx, frame.width + " × " + frame.height + " · Centered", marks)
			ctx.clearRect(0, 0, frame.width, frame.height)
		}
		ctx.drawImage(image, -left * width * scale / 100, -top * height * scale / 100, width * scale, height * scale)
		const subject = rect(keep?.map((v, i) => v - (i % 2 ? top : left)), width * scale, height * scale)
		const area = rect(textBox, frame.width, frame.height)
		const lines = [frame.width + " × " + frame.height + "  ·  " + view.objectPosition]
		if (view.subject === "clipped") lines.push("Subject clipped at every position")
		if (view.subject === "repositioned") lines.push("Shifted to keep the subject")
		if (area) {
			view.contrast = contrast(ctx, area)
			const { opaque, transparent, inks } = view.contrast
			if (opaque) lines.push(inks.map((v) => v.color + "  " + v.minimum + ":1").join("   ·   "))
			if (opaque && inks.every((v) => v.below45)) lines.push("Check text contrast")
			if (transparent) lines.push("Check transparency on the page")
			if (subject) {
				view.textOverSubject = area[0] < subject[2] && area[2] > subject[0] && area[1] < subject[3] && area[3] > subject[1]
				if (view.textOverSubject) lines.push("Text overlaps the subject")
			}
		}
		preview(adjusted ?? row, ctx, lines.join("\n"), subject, area, view.subject === "clipped" || view.textOverSubject)
		results.push(view)
	}
	return { kind: "image", width, height, frames: results }
}

// FontFace.load confirms decoding. The platform fonts actually used to paint
// the sample reveal substitution even when only one character fell back.
async function sampleFonts(page, index) {
	let cdp
	let fonts
	try {
		cdp = await page.cdp()
		await cdp.send("DOM.enable")
		await cdp.send("CSS.enable")
		const { root } = await cdp.send("DOM.getDocument")
		const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "#sample" + index })
		const result = await cdp.send("CSS.getPlatformFontsForNode", { nodeId })
		fonts = result.fonts.filter((font) => font.glyphCount > 0)
	} catch {
		// An unavailable browser measurement is never evidence of coverage.
	} finally {
		await cdp?.detach().catch(() => {})
	}
	const fallback = fonts?.length ? fonts.some((font) => !font.isCustomFont) : null
	const label = fallback === null ? "Glyph coverage unavailable" : fonts.map((f) =>
		f.familyName + " · " + f.glyphCount + " glyphs" + (f.isCustomFont ? "" : " (fallback)")).join(" / ")
	await page.raw.evaluate(({ index, label }) => {
		document.getElementById("sample" + index).previousElementSibling.textContent += " · " + label
	}, { index, label })
	return { fonts: fonts ?? [], fallback }
}

export async function reviewAssets(root, options) {
	const data = inventory(root, options)
	if (options.list) return data
	const browser = await openBrowser(root)
	try {
		const page = await browser.page({ width: 1320, height: 180, isolated: true })
		await page.raw.setContent(SHEET)
		const { frames, sample, keep, textBox, ink } = options
		const key = ["Local preview", keep && "Orange marks the subject", textBox && "Blue marks the text area · Minimum contrast over opaque pixels"].filter(Boolean)
		await page.raw.evaluate((text) => { document.getElementById("key").textContent = text }, key.join("    /    "))
		for (const [index, item] of data.items.entries()) {
			const bytes = readFileSync(resolve(root, item.file))
			if (bytes.length !== item.bytes) throw bad(item.file + " changed during review. Run again.")
			item.sha256 = createHash("sha256").update(bytes).digest("hex")
			const url = "data:" + item.mime + ";base64," + bytes.toString("base64")
			const args = [item, url, index, { frames, sample, keep, textBox, ink }].map((v) => JSON.stringify(v)).join(",")
			try {
				const details = await page.evaluate("(" + addAsset.toString() + ")(" + args + "," + planCrop.toString() + ")")
				Object.assign(item, details)
				if (item.kind === "font") Object.assign(item, await sampleFonts(page, index))
			} catch (error) {
				throw bad(`${item.file} could not be previewed. ${error.message.split("\n")[0].slice(0, 180)}`)
			}
		}
		const out = resolve(root, options.out)
		mkdirSync(out, { recursive: true })
		const dir = mkdtempSync(join(out, "review-"))
		const sheet = join(dir, "sheet.png")
		const report = join(dir, "assets.json")
		await page.screenshot(sheet, true)
		Object.assign(data, {
			sheet: portable(relative(root, sheet)), report: portable(relative(root, report)), keep, textBox,
			limitations: "Static cover previews. Contrast covers opaque pixels in the marked box, before page effects. Verify actual crops, glyphs and text on the rendered page.",
		})
		writeFileSync(report, JSON.stringify(data, null, 2) + "\n")
		return data
	} finally {
		await browser.close()
	}
}

function describe(data) {
	const lines = [`sable assets · ${data.items.length} ${data.items.length === 1 ? "file" : "files"} · ${data.bytes} bytes`]
	for (const item of data.items) {
		lines.push(item.file + " · " + item.bytes + " bytes" + (item.width ? ` · ${item.width} × ${item.height}` : ""))
		if (item.kind === "font") lines.push(item.fallback === null ? "  Font usage unavailable" : item.fallback ? "  Fallback in this sample" : "  Sample used the supplied font")
		for (const view of item.frames ?? []) {
			lines.push(`  ${view.width} × ${view.height} · object-position: ${view.objectPosition} · ${view.subject === "clipped" ? "subject cannot fit, change the frame" : view.subject}`)
			if (view.textOverSubject) lines.push("    Text overlaps the subject.")
			if (!view.contrast) continue
			for (const { color, minimum, below45 } of view.contrast.inks) {
				if (minimum !== null) lines.push(`    ${color} minimum ${minimum}:1 · ${below45} of ${view.contrast.opaque} opaque pixels below 4.5:1`)
			}
			if (view.contrast.transparent) lines.push("    Transparent pixels need the real page background.")
		}
	}
	if (data.sheet) lines.push("", data.sheet, data.report, data.limitations)
	return lines.join("\n")
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		const options = assetOptions(process.argv.slice(2))
		const data = await reviewAssets(process.cwd(), options)
		const type = options.list ? "assets.list" : "assets.review"
		console.log(options.json ? JSON.stringify({ type, data }, null, 2) : describe(data))
	} catch (error) {
		const needsBrowser = ["ERR_INSPECT_NO_BROWSER", "ERR_INSPECT_BROWSER_MISSING"].includes(error.code)
		const code = needsBrowser || error.code === "ERR_BAD_FLAG" ? error.code : "ERR_ASSETS"
		const suggestions = needsBrowser
			? [...error.suggestions.filter((s) => !s.includes("inspect --probe")), "Use sable assets <file-or-folder> --list for filenames and sizes without a browser."]
			: ["sable assets --help"]
		console.error(JSON.stringify({ type: "error", code, message: error.message, suggestions }))
		process.exitCode = 1
	}
}
