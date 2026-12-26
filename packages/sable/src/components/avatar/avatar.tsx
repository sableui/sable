"use client";

import { Avatar as Base } from "@base-ui/react/avatar"
import type { VariantProps } from "class-variance-authority"
import {
	Children,
	type ComponentProps,
	createContext,
	isValidElement,
	type ReactNode,
	useCallback,
	useContext,
	useRef,
	useState,
} from "react"
import { cn } from "../../lib/cn"
import { GradientArt } from "../gradient-art"
import { fnv1a } from "../../lib/hash"
import { isPaletteColor, PALETTE_COLORS, type PaletteColor } from "../../lib/palette"
import { mergeRefs } from "../../lib/refs"
import { useResizeObserver } from "../../lib/use-resize-observer"
import { AVATAR_SQUARE_RADIUS, avatarGroupVariants, avatarVariants } from "./avatar.variants"

/**
 * Avatar — themed wrapper over Base UI's Avatar (Root + Image + Fallback). Base
 * UI tracks the image's loading status and swaps to the fallback when the source
 * is missing, still loading, or errors — no manual onError wiring needed.
 *
 * The low-level parts (AvatarRoot/AvatarImage/AvatarFallback) are exported for
 * full control, but most callers want the ergonomic <Avatar> that composes all
 * three from `src` / `alt` / `fallback`:
 *
 *   <Avatar src={user.pfp} alt={user.name} fallback="AM" size="lg" />
 */

/** The fallback's colour: the muted surface, or a palette family's wash and ink. */
export type AvatarTone = "neutral" | PaletteColor

type RootProps = Omit<ComponentProps<typeof Base.Root>, "className"> &
	VariantProps<typeof avatarVariants> & {
		/**
		 * Paint the resting surface from a palette family instead of the muted
		 * grey: its wash behind, its deep ink on the initials — the pair a soft
		 * Badge uses, held to contrast in every theme. For a category colour (a
		 * project, a workspace, a team) that should not read as a status.
		 */
		tone?: AvatarTone
		className?: string
	}

/**
 * The family `tone="auto"` picks for a seed; near-identical names land apart.
 * Red is left out: in a list of merchants or companies one red tile reads as
 * the one with a problem.
 */
const AUTO_TONES = PALETTE_COLORS.filter((color) => color !== "red")
function toneFor(seed: string): PaletteColor {
	const hash = fnv1a(seed)
	return AUTO_TONES[((hash ^ (hash >>> 15)) >>> 0) % AUTO_TONES.length]
}

type AvatarSize = NonNullable<VariantProps<typeof avatarVariants>["size"]>
/** The row sizes. `xl`/`2xl` are portraits, which are never stacked. */
type AvatarGroupSize = NonNullable<VariantProps<typeof avatarGroupVariants>["size"]>

/** Set by AvatarGroup so every avatar inside takes the group's size. */
const AvatarGroupContext = createContext<{ size: AvatarGroupSize } | null>(null)

/**
 * The status indicator grows with a portrait. StatusDot and its 2px cut-out
 * ring are sized for row avatars (32–48px), where the ring and dot together are
 * about a quarter of the diameter; left at that size on a 160px portrait the
 * dot shrinks to a speck. Scaling the slot keeps the dot, the ring and its
 * position on the rim in proportion with no per-size StatusDot variant.
 */
const STATUS_SCALE: Partial<Record<AvatarSize, string>> = {
	xl: "scale-200",
	"2xl": "scale-250",
}

/**
 * Portraits fade their photo in over the resting surface. At row sizes the
 * swap from initials to photo is too small to register; at 96–160px it is a
 * visible pop, often across a page's largest element.
 */
const IMAGE_FADE: Partial<Record<AvatarSize, string>> = {
	xl: "motion-fade",
	"2xl": "motion-fade",
}

/**
 * The cut-out ring, by size: the 2px a group's overlap wears at row sizes,
 * thickening with the portrait so it still reads as a gap and not a hairline.
 * Its colour is the surface the avatar sits on: `--avatar-group-ring` when an
 * ancestor sets it, else the declared surface (a Card sets `--sable-surface-bg`),
 * else the page.
 */
const CUTOUT_RING: Record<AvatarSize, string> = {
	"2xs": "ring-2",
	xs: "ring-2",
	sm: "ring-2",
	md: "ring-2",
	lg: "ring-4",
	xl: "ring-4",
	"2xl": "ring-6",
}
const CUTOUT_COLOR = "ring-[color:var(--avatar-group-ring,var(--sable-surface-bg,var(--background)))]"

/** The frame. Clips the image; holds the `size`, `shape` and `tone` axes. */
export function AvatarRoot({ size, shape, tone, className, ...props }: RootProps) {
	const group = useContext(AvatarGroupContext)
	const palette = isPaletteColor(tone) ? tone : undefined
	return (
		<Base.Root
			data-palette={palette}
			className={cn(avatarVariants({ size: group?.size ?? size, shape }), palette && "bg-palette-wash", className)}
			{...props}
		/>
	)
}
AvatarRoot.displayName = "AvatarRoot"

type ImageProps = Omit<ComponentProps<typeof Base.Image>, "className"> & {
	className?: string
	/** `cover` fills and crops the frame, for a photo. `contain` fits the whole image inside it, for a logo. @default "cover" */
	fit?: "cover" | "contain"
}

/** The profile image. Fills and crops the frame; hidden by Base UI until loaded. */
export function AvatarImage({ className, fit = "cover", ...props }: ImageProps) {
	return (
		<Base.Image
			className={cn("aspect-square size-full", fit === "contain" ? "object-contain" : "object-cover", className)}
			{...props}
		/>
	)
}
AvatarImage.displayName = "AvatarImage"

type FallbackProps = Omit<ComponentProps<typeof Base.Fallback>, "className"> & {
	className?: string
}

/** Shown when no image is available — typically initials or a glyph. */
export function AvatarFallback({ className, ...props }: FallbackProps) {
	return (
		<Base.Fallback
			// Type comes from the root's size (avatarVariants); a toned root's
			// family ink replaces the muted one.
			// No taller than the size allows, on a line of its own height, so a
			// theme with larger labels still gets centred initials that fit.
			// In a stack the end padding is what the next avatar covers.
			className={cn("pe-(--avatar-covered,0px) text-[length:min(1em,var(--avatar-initials-max,1em))] leading-none text-muted-foreground [[data-palette]>&]:text-palette-text", className)}
			{...props}
		/>
	)
}
AvatarFallback.displayName = "AvatarFallback"

export interface AvatarProps extends Omit<RootProps, "tone"> {
	/**
	 * The fallback's colour. A palette family when you choose it (one per project);
	 * `auto` picks one from `seed`, the same for that name every time, so a list
	 * of companies or merchants without logos is not a column of grey tiles.
	 * @default "neutral"
	 */
	tone?: AvatarTone | "auto"
	/** Image source. When omitted (or it fails to load), the fallback shows. */
	src?: string
	/** Alt text for the image. Falls back to an empty string for decorative use. */
	alt?: string
	/** Initials or a glyph rendered when no image is shown. */
	fallback?: ReactNode
	/** Delay before showing the fallback, in ms — avoids a flash on fast loads. */
	fallbackDelay?: number
	/**
	 * A presence indicator pinned to the bottom-end edge — usually
	 * `<StatusDot tone="success" />`. It sits outside the clipped circle and wears
	 * a ring in the surface colour (the same `--avatar-group-ring` a group uses),
	 * so it reads as a cut-out, not a sticker.
	 */
	status?: ReactNode
	/**
	 * What shows when there is no image. `neutral` (default): initials on the
	 * muted surface. `art`: initials over a two-colour GradientArt seeded by the
	 * person, so everyone without a photo still gets their own, stable colour from
	 * the theme.
	 */
	variant?: "neutral" | "art"
	/**
	 * What the art, and `tone="auto"`, take their colour from. Defaults to the fallback text, then `alt`: the initials are
	 * on every appearance of a person, where `alt` is often empty on a decorative
	 * repeat, and a person must not change colour between two places on a page.
	 * Pass a user id, or a company's full name, to tell apart two that share
	 * initials.
	 */
	seed?: string | number
	/** How the image fills the frame: `cover` crops it, for a photo; `contain` fits all of it inside, for a logo. @default "cover" */
	fit?: "cover" | "contain"
	/**
	 * Ring the avatar in the colour of the surface it sits on, so where it
	 * overlaps something (a profile banner it rises into, a cover photo) it
	 * reads as cut out of it rather than stuck on top. The ring thickens with
	 * the size. @default false
	 */
	cutout?: boolean
}

/**
 * The ergonomic, all-in-one avatar. Composes Root + Image + Fallback from simple
 * props. Pass `src`/`alt` for the picture and `fallback` for the resting state.
 */
export function Avatar({
	src,
	alt,
	fallback,
	fallbackDelay,
	size,
	shape,
	tone,
	status,
	variant = "neutral",
	seed,
	fit,
	cutout = false,
	className,
	...props
}: AvatarProps) {
	// Without an image the initials are the only thing on screen, and they are
	// not a name — so `alt` becomes the avatar's accessible name instead of
	// being dropped with the <img> that never rendered.
	const named = !src && alt ? { role: "img" as const, "aria-label": alt } : null
	const colorSeed = seed ?? ((typeof fallback === "string" && fallback) || alt || undefined)
	const resolvedTone = tone === "auto" ? (colorSeed === undefined ? undefined : toneFor(String(colorSeed))) : tone
	const avatar = (
		<AvatarRoot
			size={size}
			shape={shape}
			tone={variant === "art" ? undefined : resolvedTone}
			// A loaded logo sits on the neutral surface: the picked colour stood in for it.
			className={cn(tone === "auto" && "has-[img]:bg-muted", cutout && [CUTOUT_RING[size ?? "md"], CUTOUT_COLOR], status == null ? className : undefined)}
			{...named}
			{...props}
		>
			{src ? <AvatarImage src={src} alt={alt ?? ""} fit={fit} className={size ? IMAGE_FADE[size] : undefined} /> : null}
			{variant === "art" ? (
				<AvatarFallback delay={fallbackDelay} aria-hidden={named ? true : undefined} className="size-full pe-0">
					{/* A span like the rest of the avatar, which is written inside sentences. */}
					<GradientArt render={<span />} variant="linear" seed={colorSeed} className="flex size-full items-center justify-center pe-(--avatar-covered,0px) text-overlay-foreground">
						{fallback}
					</GradientArt>
				</AvatarFallback>
			) : (
				<AvatarFallback delay={fallbackDelay} aria-hidden={named ? true : undefined}>
					{fallback}
				</AvatarFallback>
			)}
		</AvatarRoot>
	)
	if (status == null) return avatar
	// The root clips (overflow-hidden), so the indicator needs an unclipped
	// anchor around it, rounded like the avatar so a group's ring follows it.
	const anchorRadius = shape === "square" ? AVATAR_SQUARE_RADIUS[size ?? "md"] : "rounded-full"
	return (
		<span data-slot="avatar-status-anchor" className={cn("relative inline-flex shrink-0", anchorRadius, className)}>
			{avatar}
			{/* Centred ON the circle's rim at 45°, not in the bounding box's corner
			    (which lies ~15% of the size outside the circle, so the dot floated
			    off it): r(1 − 1/√2) ≈ 14.6% in from each edge, then pulled back by
			    half its own size. A square has a real corner, so the dot sits on
			    it, a little inside where the rounding begins. */}
			<span
				data-slot="avatar-status"
				className={cn(
					"absolute flex translate-x-1/2 translate-y-1/2 rounded-full rtl:-translate-x-1/2 *:ring-2 *:ring-[color:var(--avatar-group-ring,var(--background))]",
					shape === "square" ? "end-[6%] bottom-[6%]" : "end-[14.6%] bottom-[14.6%]",
					size ? STATUS_SCALE[size] : undefined,
				)}
			>
				{status}
			</span>
		</span>
	)
}
Avatar.displayName = "Avatar"

export interface AvatarGroupCountProps
	extends Omit<RootProps, "children"> {
	/** How many people are not shown. Renders as "+N". */
	count: number
	/** What screen readers hear instead of "+N". Defaults to "and N more". */
	label?: string
}

/**
 * The "+N" overflow avatar at the end of a group. Sighted users see "+4";
 * screen readers hear "and 4 more" (or your `label`). AvatarGroup renders one
 * automatically when `max` or `total` leaves people out — use this part
 * directly only when you lay the stack out yourself.
 */
// "+1281" does not fit an avatar-sized circle; "+1.3K" does.
const COMPACT_COUNT = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 })

export function AvatarGroupCount({
	count,
	label,
	className,
	...props
}: AvatarGroupCountProps) {
	return (
		<AvatarRoot className={className} {...props}>
			<span aria-hidden className="text-muted-foreground">
				+{count >= 1000 ? COMPACT_COUNT.format(count) : count}
			</span>
			<span className="sr-only">{label ?? `and ${count} more`}</span>
		</AvatarRoot>
	)
}
AvatarGroupCount.displayName = "AvatarGroupCount"

/** Two circles less one overlap, per size (see avatarGroupVariants). */
const FIT_MIN_WIDTH: Record<AvatarGroupSize, string> = {
	"2xs": "min-w-9",
	xs: "min-w-11",
	sm: "min-w-15",
	md: "min-w-[--spacing(18.5)]",
	lg: "min-w-22",
}

export interface AvatarGroupProps
	extends Omit<ComponentProps<"div">, "className"> {
	/**
	 * Size of every avatar in the group: 20px / 24px for dense rows, 32px /
	 * 40px / 48px otherwise. Overrides each
	 * child's own size. The portrait sizes (`xl`, `2xl`) are not offered: a
	 * stack is a row-sized summary of people, never a set of portraits.
	 */
	size?: AvatarGroupSize
	/**
	 * The surface the group sits on, so the separating ring matches it. Omit to
	 * inherit `--avatar-group-ring` from an ancestor (falling back to the page
	 * background).
	 */
	surface?: "background" | "card" | "popover" | "muted"
	/** Show at most this many avatars; the rest collapse into a "+N" count. */
	max?: number
	/**
	 * Show only as many avatars as fit the width the group is given, folding the
	 * rest into the "+N" count — "MO SR JL +4" becomes "MO SR +5" when a row
	 * gets tight, instead of the row wrapping. The group fills the space its
	 * container leaves it (`flex-1 min-w-0` in a flex row), always keeps at least
	 * one avatar, and still respects `max`.
	 */
	fit?: boolean
	/**
	 * The real number of people when you only pass some of them (e.g. the first
	 * three of 12 collaborators). The "+N" count is `total` minus the avatars shown.
	 */
	total?: number
	/** Screen-reader text for the "+N" count. Receives N; defaults to "and N more". */
	countLabel?: (count: number) => string
	className?: string
}

/**
 * AvatarGroup — an overlapping stack of avatars with an optional "+N" overflow.
 * Name the group for screen readers with `aria-label` ("12 collaborators").
 *
 *   <AvatarGroup aria-label="12 collaborators" total={12} max={3} surface="card">
 *     {people.map((p) => <Avatar key={p.id} src={p.pfp} alt={p.name} fallback={p.initials} />)}
 *   </AvatarGroup>
 */
export function AvatarGroup({
	size,
	surface,
	max,
	fit = false,
	total,
	countLabel,
	className,
	children,
	ref,
	...props
}: AvatarGroupProps) {
	const items = Children.toArray(children).filter(isValidElement)
	const people = total ?? items.length
	// How many circles (avatars + the count) fit the group's width; null until
	// measured, and always null without `fit`.
	const [slots, setSlots] = useState<number | null>(null)
	const groupRef = useRef<HTMLDivElement>(null)
	const measure = useCallback(() => {
		const el = groupRef.current
		const first = el?.firstElementChild as HTMLElement | null | undefined
		if (!fit || !el || !first) return
		const diameter = first.offsetWidth
		const second = first.nextElementSibling as HTMLElement | null
		// The step between circles is their diameter less the overlap.
		const step = second ? Math.abs(second.offsetLeft - first.offsetLeft) : diameter
		if (!diameter || !step) return
		setSlots(Math.max(1, Math.floor((el.clientWidth - diameter) / step) + 1))
	}, [fit])
	useResizeObserver(measure, [groupRef])

	let limit = max !== undefined && max >= 0 ? max : items.length
	// Out of room: give one slot to the count and fill the rest with avatars.
	if (slots !== null && Math.min(limit, items.length) + (people > Math.min(limit, items.length) ? 1 : 0) > slots) {
		limit = Math.min(limit, Math.max(1, slots - 1))
	}
	const shown = items.length > limit ? items.slice(0, limit) : items
	const overflow = Math.max(0, people - shown.length)
	const resolvedSize: AvatarGroupSize = size ?? "md"
	return (
		<AvatarGroupContext.Provider value={{ size: resolvedSize }}>
			<div
				ref={mergeRefs(groupRef, ref)}
				role="group"
				className={cn(
					avatarGroupVariants({ size: resolvedSize, surface }),
					// Fill the space the container leaves, rather than hug the avatars,
					// so the width measured is the width available. `contain:
					// inline-size` drops the avatars from the group's min-content width;
					// without it a grid or flex parent sizes its track to fit all of
					// them, and the group is never narrow enough to fold.
					fit && "w-auto flex-1 [contain:inline-size]",
					// …but never narrower than the least it will draw (one avatar and
					// the count), so a row that cannot fit even that wraps its other
					// items instead of letting the count slide under them.
					fit && FIT_MIN_WIDTH[resolvedSize],
					className,
				)}
				{...props}
			>
				{shown}
				{overflow > 0 ? (
					<AvatarGroupCount
						count={overflow}
						label={countLabel?.(overflow)}
					/>
				) : null}
			</div>
		</AvatarGroupContext.Provider>
	)
}
AvatarGroup.displayName = "AvatarGroup"
