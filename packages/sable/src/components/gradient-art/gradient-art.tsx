"use client";

import { type ComponentProps, useEffect, useRef } from "react"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "../../lib/cn"
// Types only: the renderer (WebGL plus Paper's shaders) loads on first paint, so
// an app that never shows art, or shows only the CSS stand-in, never ships it.
import type { ArtVariant, Rgba } from "./renderer"

/** The decorative tones art can be painted from — the palette's `--tone-*` family. */
export type ArtTone = "info" | "3" | "2" | "1" | "warning"

/**
 * The theme's art palette (ART_TOKENS): each preset paints its own — Ember's
 * fire, Prism's airbrushed pastels, Meridian's grainy monochrome. Unset slots
 * are transparent and skipped.
 */
const ART_SLOTS = ["var(--art-1)", "var(--art-2)", "var(--art-3)", "var(--art-4)", "var(--art-5)", "var(--art-6)"]
const ART_GROUND = "var(--art-ground)"

/**
 * A tone as art paints it when `tones` overrides the theme's palette: lifted
 * and a touch more saturated than the token, the same recipe the default
 * --art-* tokens use. Every colour string feeds both the CSS fallback and the
 * shader, so the fade from one to the other never shifts colour.
 */
// design-lint-disable-next-line inline-color -- relative colour derived from the theme's own --tone token, so it follows every look
const lifted = (tone: ArtTone) => `oklch(from var(--tone-${tone}) clamp(0.5, calc(l + 0.16), 0.9) max(calc(c * 1.25), 0.1) h)`
/**
 * The ground: the brand, steeped in the first tone's hue. A near-black primary
 * (Sable's own) painted as-is put a black streak through the mesh and turned
 * every warm tone it touched to olive; steeped, it is a deep shade of the
 * palette, and a chromatic brand still reads as itself.
 */
// design-lint-disable-next-line inline-color -- relative colour derived from the theme's own tokens, so it follows every look
const ground = (tone: ArtTone) => `color-mix(in oklab, var(--primary) 55%, oklch(from var(--tone-${tone}) 0.3 c h))`

/** A seed as 0–1: a number is taken mod 1 after scaling; a string is hashed (FNV-1a). */
function seedValue(seed: string | number | undefined): number {
	if (seed == null) return 0.37
	if (typeof seed === "number") return Math.abs(seed * 0.618034) % 1
	let hash = 2166136261
	for (let i = 0; i < seed.length; i++) {
		hash ^= seed.charCodeAt(i)
		hash = Math.imul(hash, 16777619)
	}
	return (hash >>> 0) / 4294967296
}

/**
 * The CSS stand-in: radial spots of the palette over the ground, placed around
 * the box by the seed. It is what prerendered HTML, a browser without WebGL2
 * and the first frame all show, and it stays underneath the shader.
 */
function fallback(palette: readonly string[], groundColor: string, seed: number): string {
	const spots = palette.map((color, i) => {
		const angle = (seed + i / palette.length) * Math.PI * 2
		const x = Math.round(50 + Math.cos(angle) * 38)
		const y = Math.round(50 + Math.sin(angle) * 38)
		return `radial-gradient(in oklab at ${x}% ${y}%, ${color}, transparent 60%)`
	})
	return [...spots, groundColor].join(", ")
}

/**
 * Which colour leads, from the seed. The mesh pins each colour to a spot by its
 * index, so with a fixed order every seed got the same colour in the same
 * place and a row of avatars came out as one family of near-twins. Rotating
 * the palette by the seed hands each item its own leading colour.
 */
function rotate<T>(items: readonly T[], seed: number): T[] {
	if (items.length < 2) return [...items]
	const shift = Math.floor(seed * 7919) % items.length
	return [...items.slice(shift), ...items.slice(0, shift)]
}

/**
 * The seed's own variant of the palette: every colour turned by the same few
 * degrees of hue and stepped a little lighter or darker. Rotation alone was not
 * enough: a preset whose art is one family (Ember's fire, a brand-derived
 * palette) painted every artist the same red-orange, and a row of portraits
 * could not be told apart. The turn is bounded (±20°, ±0.04 lightness), so the
 * art stays inside the preset's family, and shared by the whole palette, so
 * its harmony holds. Written as relative colour, so the CSS stand-in and the
 * shader resolve exactly the same colours.
 */
const HUE_TURN = 20
const LIGHT_STEP = 0.04
const frac = (n: number) => n - Math.floor(n)
function nudge(color: string, seed: number): string {
	// Decorrelated from `rotate`'s pick of the leading colour, so the two vary independently.
	const dh = ((frac(seed * 7.31) * 2 - 1) * HUE_TURN).toFixed(1)
	const dl = ((frac(seed * 13.7) * 2 - 1) * LIGHT_STEP).toFixed(3)
	// design-lint-disable-next-line inline-color -- relative colour over the theme's own art token
	return `oklch(from ${color} clamp(0, calc(l + ${dl}), 1) c calc(h + ${dh}))`
}

/**
 * The linear variant's two stops: one palette colour, then that colour turned
 * a short way round the hue wheel and a step lighter. Two different palette
 * colours can sit across the wheel from each other, and the blend between those
 * goes through grey; a neighbour stays clean in every preset, and the step gives
 * a monochrome preset, which has no hue to turn, a gradient as well. Only the
 * first four slots lead, the ones every preset sets: a transparent lead would
 * paint nothing.
 */
const LINEAR_SLOTS = ART_SLOTS.slice(0, 4)
const LINEAR_TURN = 45
const LINEAR_STEP = 0.06
function linear(color: string): string {
	// design-lint-disable-next-line inline-color -- relative colour over the theme's own art token
	return `linear-gradient(135deg in oklab, ${color}, oklch(from ${color} min(calc(l + ${LINEAR_STEP}), 0.97) c calc(h + ${LINEAR_TURN})))`
}

/**
 * A vivid linear lead: lifted and saturated, because a colour held dark enough
 * for full text contrast turns yellow and orange to olive and brown. Overlay ink
 * on it is legible rather than AA: the art's short labels are initials, a
 * decorative cue beside a name that `alt` carries. The seed picks the spot in the
 * lightness band, so people stay tellable apart in a monochrome preset. Chroma
 * scales rather than pins, so a neutral slot stays neutral.
 */
const BRIGHT_LIGHT = 0.58
const BRIGHT_BAND = 0.08
function bright(color: string, seed: number): string {
	const light = (BRIGHT_LIGHT + frac(seed * 23.1) * BRIGHT_BAND).toFixed(3)
	// design-lint-disable-next-line inline-color -- relative colour over the theme's own art token
	return `oklch(from ${color} ${light} min(calc(c * 1.6), 0.24) h)`
}

/** How strongly the art is painted: the preset's art as-is, or a pastel wash of it. */
export type ArtIntensity = "vivid" | "soft"

/**
 * The soft (pastel wash) intensity: each colour lifted into a high, narrow
 * lightness band and half its chroma — the iridescent "aura" AI products put
 * behind floating chips, logo tiles and card header bands. Lightness is
 * remapped, not pinned, so the palette keeps a little of its own light and
 * dark; chroma is halved, so the hues stay the preset's. It applies to the
 * ground as well, so nothing dark streaks through the wash, and it does not
 * mix toward the background: the aura stays bright pastel in dark mode too.
 * Relative colour again, so the CSS stand-in and the shader resolve the same.
 */
// design-lint-disable-next-line inline-color -- relative colour over the theme's own art tokens, so it follows every look
const pastel = (color: string) => `oklch(from ${color} clamp(0.84, calc(0.8 + l * 0.15), 0.95) min(calc(c * 0.5), 0.09) h)`

/** A 0–1 art parameter from the element's cascade, or its default when unset. */
function param(style: CSSStyleDeclaration, name: string, fallbackValue: number): number {
	const n = Number.parseFloat(style.getPropertyValue(name))
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallbackValue
}

/** Keep a shader frame under ~1.5M pixels, whatever the box and screen. */
const MAX_PIXELS = 1_500_000

export interface GradientArtProps extends ComponentProps<"div"> {
	/**
	 * `mesh` (default) — soft spots of colour pulled together by gentle waves
	 * (Paper's static mesh gradient). `grain` — glowing light over deep corners
	 * with a printed, grainy texture (Paper's grain gradient). `linear` — two
	 * neighbouring colours in a plain CSS gradient, for small sizes where a mesh
	 * turns to mud. It loads no shader, and takes overlay ink for short initials.
	 */
	variant?: ArtVariant | "linear"
	/**
	 * Paint these `--tone-*` colours instead of the theme's art palette. Leave it
	 * unset to follow the preset's own art direction (the --art-* tokens).
	 */
	tones?: readonly ArtTone[]
	/**
	 * Fixes the composition: the same seed paints the same art in every theme.
	 * Pass a stable id — a name for an avatar, a title for a cover — so each
	 * item keeps its own look across renders and reloads.
	 */
	seed?: string | number
	/**
	 * `vivid` (default) paints the preset's art at full strength. `soft` turns
	 * every colour and the ground into a light pastel of itself — a wash to
	 * stage white chips, logo tiles or a card's header band on, in light and
	 * dark alike. It is a light ground: put content on a card or chip over it,
	 * not overlay-foreground text straight on it.
	 */
	intensity?: ArtIntensity
	/** Paint on another element instead of a `<div>`: `render={<span className="block" />}` inside a line of text. */
	render?: useRender.RenderProp
}

/**
 * GradientArt — placeholder artwork painted from the theme's art direction:
 * the --art-* tokens (colours, ground, warp, softness, grain), which each
 * preset sets for itself and which default to the decorative tones over the
 * brand. It follows every preset, mode and live edit, the way a CSS gradient
 * would, with a shader's depth.
 *
 * It renders a CSS gradient first (prerendered HTML, no WebGL2, the first
 * frame) and fades the shader in over it once painted. The shader is static:
 * it paints on mount, on resize and when the theme changes, through one WebGL
 * context shared by every instance, so a page of avatars costs one context.
 * Off-screen instances wait until they are near the viewport.
 *
 * Children render above the art: initials, a play glyph, a caption.
 */
export function GradientArt({ variant = "mesh", tones, seed, intensity = "vivid", className, style, children, render, ref, ...props }: GradientArtProps) {
	const root = useRef<HTMLDivElement>(null)
	const canvas = useRef<HTMLCanvasElement>(null)
	const probes = useRef<HTMLSpanElement>(null)
	const value = seedValue(seed)
	const flat = variant === "linear"
	const finish = (color: string) => {
		if (intensity === "soft") return pastel(nudge(color, value))
		return flat ? bright(nudge(color, value), value) : nudge(color, value)
	}
	const palette = (tones?.length ? tones.map(lifted) : flat ? LINEAR_SLOTS : ART_SLOTS).map(finish)
	const groundColor = finish(tones?.length ? ground(tones[0]) : ART_GROUND)
	// The ground is in the key too: grain paints it, and soft changes it.
	const paletteKey = [groundColor, ...palette].join(" ")
	const background = flat ? linear(rotate(palette, value)[0]) : fallback(rotate(palette, value), groundColor, value)

	useEffect(() => {
		const element = root.current
		const target = canvas.current
		const swatches = probes.current
		if (variant === "linear" || !element || !target || !swatches) return
		const shader = variant
		if (typeof IntersectionObserver === "undefined" || typeof ResizeObserver === "undefined") return
		let cancelled = false
		let teardown: (() => void) | undefined
		// The CSS stand-in is already on screen; the shader fades in over it once
		// its renderer has loaded, exactly as it does once a frame has painted.
		import("./renderer").then(
			(renderer) => {
				if (!cancelled) teardown = start(renderer)
			},
			() => {
				/* never loaded: the art stays on its CSS stand-in */
			},
		)
		return () => {
			cancelled = true
			teardown?.()
		}

		function start({ artSupported, cssColorToRgba, onArtInvalidate, onThemeChange, paintArt }: typeof import("./renderer")) {
			if (!element || !target || !swatches || !artSupported()) return
			let visible = false
			let frame = 0
			let last = ""

			const paint = () => {
				frame = 0
				if (!visible) return
				const rect = element.getBoundingClientRect()
				if (!rect.width || !rect.height) return
				let ratio = Math.min(window.devicePixelRatio || 1, 2)
				const pixels = rect.width * rect.height * ratio * ratio
				if (pixels > MAX_PIXELS) ratio *= Math.sqrt(MAX_PIXELS / pixels)
				const width = Math.max(1, Math.round(rect.width * ratio))
				const height = Math.max(1, Math.round(rect.height * ratio))
				// Resolved here, in this element's cascade, so a scoped preset paints its own art.
				const resolve = (probe: Element) => cssColorToRgba(getComputedStyle(probe).color)
				const [groundProbe, ...colorProbes] = Array.from(swatches.children)
				// An unset art slot is transparent: skip it rather than paint a hole.
				const colors = rotate(
					colorProbes.map(resolve).filter((c): c is Rgba => c != null && c[3] > 0.01),
					value,
				)
				const groundRgba = groundProbe ? resolve(groundProbe) : null
				if (!colors.length) return
				const own = getComputedStyle(element)
				const character = { warp: param(own, "--art-warp", 0.8), softness: param(own, "--art-softness", 0.88), grain: param(own, "--art-grain", 0) }
				const key = JSON.stringify([shader, value, width, height, colors, groundRgba, character])
				if (key === last) return
				// Grain lays its bands over the ground. Mesh paints only the palette:
				// every colour there is a spot of equal weight, and a dark ground as one
				// of them cut a streak through the field. A theme that wants dark in its
				// mesh (Ember's falloff into black) puts it in the palette on purpose.
				const ordered = shader === "grain" && groundRgba ? [groundRgba, ...colors] : colors
				if (paintArt(target, { variant: shader, colors: ordered, seed: value, width, height, pixelRatio: ratio, ...character })) {
					last = key
					target.dataset.painted = ""
				}
			}
			const schedule = () => {
				if (!frame) frame = requestAnimationFrame(paint)
			}
			const repaint = () => {
				last = ""
				schedule()
			}

			const intersection = new IntersectionObserver(
				([entry]) => {
					visible = entry.isIntersecting
					if (visible) schedule()
				},
				{ rootMargin: "200px" },
			)
			intersection.observe(element)
			const resize = new ResizeObserver(schedule)
			resize.observe(element)
			const offTheme = onThemeChange(schedule)
			const offInvalidate = onArtInvalidate(repaint)
			return () => {
				cancelAnimationFrame(frame)
				intersection.disconnect()
				resize.disconnect()
				offTheme()
				offInvalidate()
			}
		}
	}, [variant, value, intensity, paletteKey])

	const content = (
		<>
			{flat ? null : (
				<>
					{/* Behind the children (isolate makes the negative z stay inside), over the fallback. */}
					<canvas
						ref={canvas}
						aria-hidden
						className="pointer-events-none absolute inset-0 -z-10 size-full opacity-0 motion-interactive data-[painted]:opacity-100"
						style={{ transitionProperty: "opacity" }}
					/>
					{/* The colours the shader paints, resolved by the browser in this element's cascade. */}
					<span ref={probes} hidden>
						<span style={{ color: groundColor }} />
						{palette.map((color) => (
							<span key={color} style={{ color }} />
						))}
					</span>
				</>
			)}
			{children}
		</>
	)
	return useRender({
		render: render ?? <div />,
		ref: [root, ref ?? null],
		props: {
			"data-slot": "gradient-art",
			"data-variant": variant,
			"data-intensity": intensity,
			className: cn("relative isolate overflow-hidden", className),
			style: { background, ...style },
			...props,
			children: content,
		},
		defaultTagName: "div",
	})
}
GradientArt.displayName = "GradientArt"
