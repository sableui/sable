"use client"

import { Toggle as BaseToggle } from "@base-ui/react/toggle"
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group"
import { type ComponentProps, createContext, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode, useContext, useMemo, useRef } from "react"
import { cn } from "../../lib/cn"
import { FIELD_PX } from "../../lib/field-shell"
import { FLOATING_OPTION_FOCUS, FLOATING_SURFACE } from "../../lib/floating"
import { HighlightGlide } from "../../lib/highlight-glide"
import { SEGMENTED_INNER_RADIUS, SEGMENTED_ITEM, SEGMENTED_TRACK } from "../../lib/segmented"
import { trimLabel } from "../../lib/trim-label"
import { type MotionLevel, motionAttribute } from "../../motion/MotionProvider"

/** How a ToggleGroup draws its toggles. */
export type ToggleGroupAppearance = "default" | "segmented" | "tiles" | "list"

/** Where the toggles stand: on a page or card, or over a picture or a scene. */
export type ToggleVariant = "default" | "floating"

/**
 * A tile: a figure and its caption stacked, the whole tile the toggle. Square,
 * edge to edge, divided from its neighbour by a hairline, and padded from the
 * card's own `--card-p` so it lines up with the card's content at any density.
 * The pressed tile takes the accent fill; the focus ring is drawn inside, since
 * the tiles run to the card's clipped edges.
 */
const TILE =
	"flex h-auto min-w-0 flex-1 cursor-pointer flex-col items-start justify-center px-(--card-p,--spacing(6)) py-4 text-start text-foreground motion-interactive sable-surface-interactive not-first:border-s not-first:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"

/**
 * A row of a list: one option per line, the whole line the toggle, its name at
 * the start and a count or value at the end. The rows are the group's width, so
 * place and pad the group. `relative z-10` keeps the words above the glide.
 */
const ROW =
	"relative z-10 flex h-auto w-full min-w-0 cursor-pointer items-center justify-start gap-3 rounded-md px-3 py-2 text-start text-foreground motion-interactive sable-surface-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"

const ROW_SIZE = {
	sm: "min-h-(--control-md) text-label-lg pointer-coarse:min-h-11",
	md: "min-h-(--control-lg) text-title-sm",
}

/**
 * Over a picture: the group's track, or each loose toggle, wears the floating
 * material, and the pressed option is its two colours the other way round. The
 * accent fill was measured on the page's surfaces, not on whatever is behind.
 */
const FLOATING_OPTION =
	`text-floating-foreground hover:text-floating-foreground data-[pressed]:bg-floating-selected data-[pressed]:text-floating-selected-foreground data-[pressed]:hover:text-floating-selected-foreground ${FLOATING_OPTION_FOCUS}`
/** Forced colors flattens every fill to the page, so the chosen option takes the system's own pair. */
const FORCED_PRESSED =
	"forced-colors:data-[pressed]:forced-color-adjust-none forced-colors:data-[pressed]:bg-[SelectedItem] forced-colors:data-[pressed]:text-[SelectedItemText]"
/** Inside a track that already carries the tint, a hover is one more layer of it. */
const FLOATING_HOVER = "[--sable-surface-hover-bg:var(--floating-hover)] [--sable-surface-hover-fg:var(--floating-foreground)]"

/**
 * Base UI reads an empty `value` as no value: the option took no presses and
 * never showed as chosen, with no warning. "" is the natural value for "All" or
 * "None", so it travels under this name inside the group and comes back as "".
 */
const EMPTY_VALUE = "sable:empty"
const toInner = (value: string) => (value === "" ? EMPTY_VALUE : value)
const allInner = <Values extends readonly string[] | undefined>(values: Values) => (values?.includes("") ? (values.map(toInner) as unknown as Values) : values)
const toOuter = (value: string) => (value === EMPTY_VALUE ? "" : value)

const ToggleVariantContext = createContext<ToggleVariant>("default")
/** Set by a group with `onHighlightChange`: an option reports itself here. */
const ToggleHighlightContext = createContext<((value: string | null, option?: HTMLElement) => void) | null>(null)

const ToggleAppearanceContext = createContext<ToggleGroupAppearance>("default")

/** `sm` sits beside small controls (the default); `md` matches a default Button, Input or NumberField. */
export type ToggleSize = "sm" | "md"

const ToggleSizeContext = createContext<ToggleSize>("sm")

/** A segmented option at `md`: the control height less the track's border and inset (1px + 2px, twice). */
const SEGMENTED_MD = "[--pill-height:calc(var(--control-md)-6px)] min-w-(--pill-height) [--pill-px:--spacing(3)]"

/**
 * Toggle — themed wrapper over Base UI's Toggle (a two-state, pressed-or-not
 * button). The ARIA `aria-pressed` wiring, keyboard handling, and optional
 * group membership all come from Base UI. Pressed state is read from the
 * `data-[pressed]` attribute. Compose standalone:
 *
 *   <Toggle aria-label="Bold"><Icon name="bold" /></Toggle>
 *   <Toggle pressed={on} onPressedChange={setOn}>Mute</Toggle>
 *
 * Or inside a ToggleGroup, where each Toggle carries a `value`:
 *
 *   <ToggleGroup defaultValue={["list"]}>
 *     <Toggle value="list" aria-label="List view"><Icon name="list" /></Toggle>
 *     <Toggle value="grid" aria-label="Grid view"><Icon name="grid" /></Toggle>
 *   </ToggleGroup>
 */
type ToggleProps = Omit<ComponentProps<typeof BaseToggle>, "className"> & {
	className?: string
	/**
	 * The control's height: `sm` (32px, or a 34px segmented track) or `md`, the
	 * height of a default Button and Input. Inside a ToggleGroup it follows the
	 * group's `size`.
	 * @default "sm"
	 */
	size?: ToggleSize
	/**
	 * `floating` is for a toggle over a picture or a scene: the material of
	 * `<Button variant="floating">`. Inside a ToggleGroup it follows the group's
	 * `variant`.
	 * @default "default"
	 */
	variant?: ToggleVariant
	/** Before the label: an icon, a colour dot, a thumbnail. */
	leading?: ReactNode
	/**
	 * After the label: a count, a price, a unit. In `appearance="list"` it stands
	 * at the row's end in tabular figures, so counts line up down the list. It is
	 * part of the option's name ("Cars 24").
	 */
	trailing?: ReactNode
}

export function Toggle({ className, size: ownSize, variant: ownVariant, leading, trailing, children, value, onPointerEnter, onFocus, ...props }: ToggleProps) {
	const appearance = useContext(ToggleAppearanceContext)
	const groupVariant = useContext(ToggleVariantContext)
	const highlight = useContext(ToggleHighlightContext)
	const floating = (ownVariant ?? groupVariant) === "floating"
	const list = appearance === "list"
	const groupSize = useContext(ToggleSizeContext)
	const size = ownSize ?? groupSize
	return (
		<BaseToggle
			className={cn(
				appearance === "segmented"
					? cn(
							SEGMENTED_ITEM,
							"sable-pill sable-button-shape cursor-pointer whitespace-nowrap text-label-md data-[pressed]:hover:text-accent-foreground",
							size === "md" ? SEGMENTED_MD : "[--pill-px:--spacing(2)]",
						)
					: appearance === "tiles"
						? TILE
						: list
							? cn(ROW, ROW_SIZE[size])
							: cn(
								"inline-flex h-(--control-sm) min-w-(--control-sm) cursor-pointer items-center justify-center rounded-sm px-(--field-px) text-label-md text-muted-foreground motion-interactive motion-press",
								// Hover is the surface's quiet step, NOT the pressed fill: with
								// both on bg-accent an unpressed toggle looked pressed under the
								// pointer, which is the one state a toggle must never fake.
								"sable-surface-interactive",
								"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
								size === "sm" && FIELD_PX.sm,
								size === "md" && cn("h-(--control-md) min-w-(--control-md)", FIELD_PX.md),
								floating && FLOATING_SURFACE,
							),
				"data-[pressed]:bg-accent data-[pressed]:text-accent-foreground",
				floating && cn(FLOATING_HOVER, FLOATING_OPTION),
				FORCED_PRESSED,
				"disabled:pointer-events-none disabled:opacity-50",
				// An icon beside a label is spaced like Button's; without it they touched.
				!list && appearance !== "segmented" && "gap-(--control-gap)",
				"[&_svg]:shrink-0",
				// A tile's caption and figure are one unit, set closer than an icon and label.
				appearance === "tiles" && "gap-1",
				className,
			)}
			value={value === undefined ? undefined : toInner(value)}
			{...props}
			onPointerEnter={(event) => {
				onPointerEnter?.(event)
				// A finger has no hover: its "enter" is the press that chooses.
				if (event.pointerType !== "touch" && value !== undefined) highlight?.(value, event.currentTarget)
			}}
			onFocus={(event) => {
				onFocus?.(event)
				// The keyboard's highlight. Focus from a click is the click's own choice.
				if (value !== undefined && event.currentTarget.matches(":focus-visible")) highlight?.(value, event.currentTarget)
			}}
		>
			{leading}
			{list ? (
				<span className="min-w-0 flex-1 break-words">{children}</span>
			) : appearance === "segmented" ? trimLabel(children) : children}
			{/* Layout drops this space; a screen reader needs it to say "Cars 24", not "Cars24". */}
			{trailing != null && trailing !== false ? " " : null}
			{trailing != null && trailing !== false ? (
				<span
					data-slot="toggle-trailing"
					className={cn(
						"shrink-0 tabular-nums lining-nums",
						!floating && "text-muted-foreground in-data-[pressed]:text-inherit",
						list && "ms-auto text-end",
					)}
				>
					{trailing}
				</span>
			) : null}
		</BaseToggle>
	)
}
Toggle.displayName = "Toggle"

/**
 * ToggleGroup — themed wrapper over Base UI's ToggleGroup. Shares pressed state
 * across a row of child Toggles. Single-select by default (`multiple={false}`);
 * pass `multiple` to allow several pressed at once. Arrow-key roving focus and
 * the `value`/`defaultValue`/`onValueChange` contract come from Base UI.
 */
type ToggleGroupProps = Omit<
	ComponentProps<typeof BaseToggleGroup>,
	"className"
> & {
	className?: string
	/**
	 * `default` — a loose row of toggles. `segmented` — the capsule segmented
	 * control (lib/segmented, the same look as ThemeSwitcher): one track, the
	 * pressed option filled. Use segmented for a single-select view switch.
	 * `tiles` — stat tiles that are the switch: each toggle a caption over a
	 * figure, square and edge to edge, padded from the card's `--card-p` and
	 * divided by hairlines. For totals that pick what a chart plots
	 * (DeviceComparisonBlock); place the group, its edges are the tiles' own.
	 * `list` — one option per line, large enough to aim at, with a count or value
	 * at the end (`trailing`): a filter, a map's legend, the parts of a car. Up
	 * and Down move through it.
	 * @default "default"
	 */
	appearance?: ToggleGroupAppearance
	/**
	 * `floating` for a group over a picture, a map or a scene: the track (or each
	 * loose toggle) wears the theme's floating material, solid or glass, and the
	 * pressed option shows its two colours reversed.
	 * @default "default"
	 */
	variant?: ToggleVariant
	/**
	 * The option the reader is considering: under the pointer, or reached with the
	 * arrow keys. `null` when there is none, so a preview is
	 * `highlighted ?? value` and goes back by itself. It ends when the pointer or
	 * focus leaves the group and on Escape, which it takes only while an option
	 * other than the chosen one is highlighted, so a dialog around it stays open.
	 * Choosing still goes through `onValueChange`. A touch screen has no
	 * highlight: a tap chooses.
	 */
	onHighlightChange?: (value: string | null) => void
	/** Run the whole width, sharing it equally between the toggles. @default false */
	stretch?: boolean
	/**
	 * The height of the group: `sm` (a 34px segmented track, 32px toggles) or
	 * `md`, which lines up with a default Button, Input or NumberField in the
	 * same row, on a touch screen too.
	 * @default "sm"
	 */
	size?: ToggleSize
	/**
	 * How much motion this component uses: `full` (default) inherits the app's
	 * policy, `subtle` keeps feedback and drops the glide, `off` stills it. It
	 * can only turn motion down — it never overrides a reader's reduce-motion
	 * setting.
	 * @default "full"
	 */
	motion?: MotionLevel
}

/**
 * A single-select segmented group or list draws its pressed fill ONCE, as a glider that
 * travels to the chosen option (lib/highlight-glide, `follow="data-pressed"`),
 * instead of every option toggling its own `bg-accent`. One fill that moves is
 * what makes a view switch read as "the same control, now pointing here"; two
 * fills swapping read as two controls.
 *
 * The options keep `data-[pressed]:bg-accent` as the fallback for the frame
 * before the glider mounts (server render, no JS). Once it does, it marks the
 * track `data-glide` and this selector clears the options' own fill — the same
 * hand-off the menus use (styles.css → "Highlight glide"). The ink stays on the
 * option: the glider is decoration, `aria-pressed` is the state.
 *
 * Multi-select has no single place for a fill to travel to, so it keeps one
 * fill per pressed option.
 */
const SEGMENTED_GLIDE_HANDOFF = "[&[data-glide]>[data-pressed]]:bg-transparent"

export function ToggleGroup({
	className,
	appearance = "default",
	stretch = false,
	size = "sm",
	variant = "default",
	motion,
	children,
	value,
	defaultValue,
	onValueChange,
	onHighlightChange,
	onPointerLeave,
	onBlur,
	onKeyDown,
	orientation = appearance === "list" ? "vertical" : "horizontal",
	...props
}: ToggleGroupProps) {
	const floating = variant === "floating"
	const list = appearance === "list"
	const glide = (appearance === "segmented" || list) && !props.multiple
	// A view switch always shows a view, and a tile set always plots one: pressing
	// the chosen option is not a way to choose nothing, so that press is declined
	// rather than left to every caller.
	const keepOne = (glide || appearance === "tiles") && !props.multiple
	const handleValueChange: ToggleGroupProps["onValueChange"] = (value, details) => {
		if (keepOne && value.length === 0) {
			details.cancel()
			return
		}
		onValueChange?.(value.map(toOuter), details)
	}

	const report = useRef(onHighlightChange)
	report.current = onHighlightChange
	const highlighted = useRef<string | null>(null)
	const option = useRef<HTMLElement | undefined>(undefined)
	const highlight = useMemo(() => {
		if (!onHighlightChange) return null
		return (next: string | null, element?: HTMLElement) => {
			option.current = element
			if (next === highlighted.current) return
			highlighted.current = next
			report.current?.(next)
		}
		// Only whether there is a listener matters; `report` holds the latest one.
	}, [!onHighlightChange])
	const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
		onPointerLeave?.(event as Parameters<NonNullable<typeof onPointerLeave>>[0])
		highlight?.(null)
	}
	const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
		onBlur?.(event as Parameters<NonNullable<typeof onBlur>>[0])
		if (!event.currentTarget.contains(event.relatedTarget)) highlight?.(null)
	}
	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		onKeyDown?.(event as Parameters<NonNullable<typeof onKeyDown>>[0])
		if (event.key !== "Escape" || highlighted.current === null) return
		const chosen = option.current?.hasAttribute("data-pressed")
		highlight?.(null)
		// Nothing was being tried on, so the key belongs to whatever is around this.
		if (chosen) return
		event.stopPropagation()
		event.preventDefault()
	}

	return (
		<ToggleAppearanceContext.Provider value={appearance}>
		<ToggleSizeContext.Provider value={size}>
		<ToggleVariantContext.Provider value={variant}>
		<ToggleHighlightContext.Provider value={highlight}>
			<BaseToggleGroup
				data-appearance={appearance}
				data-motion={motionAttribute(motion)}
				className={cn(
					appearance === "segmented"
						? SEGMENTED_TRACK
						: appearance === "tiles"
							? "flex items-stretch"
							: list
								? "relative flex w-full flex-col items-stretch gap-0.5"
								: "inline-flex items-center gap-1",
					// The track carries the material; loose toggles each carry their own.
					floating && appearance !== "default" && FLOATING_SURFACE,
					floating && list && "rounded-lg p-2",
					glide && SEGMENTED_GLIDE_HANDOFF,
					// At `md` the track is the row's control height on touch too, so it
					// stays level with the button or field beside it.
					appearance === "segmented" && size === "md" && "[--segment-touch:calc(var(--control-md)-6px)]",
					stretch && !list && "flex w-full *:flex-1",
					className,
				)}
				{...props}
				value={allInner(value)}
				defaultValue={allInner(defaultValue)}
				orientation={orientation}
				onPointerLeave={handlePointerLeave}
				onBlur={handleBlur}
				onKeyDown={handleKeyDown}
				onValueChange={handleValueChange}
				// Base UI's composite emits orientation, but role=group does not
				// support that ARIA attribute. Keep the keyboard orientation prop.
				aria-orientation={props.role === "toolbar" ? orientation : undefined}
			>
				{/* Options can differ in width (labels), so the glider is measured
				    rather than stepped by SEGMENTED_STEP as ThemeSwitcher's fixed
				    icon segments are. `selection` timing: it lands on the first
				    choice with no transition and glides (motion-glide) after. */}
				{glide && (
					<HighlightGlide
						follow="data-pressed"
						timing="selection"
						className={cn(list ? "rounded-md" : SEGMENTED_INNER_RADIUS, floating ? "bg-floating-selected" : "bg-accent", "forced-colors:forced-color-adjust-none forced-colors:bg-[SelectedItem] motion-glide")}
					/>
				)}
				{children}
			</BaseToggleGroup>
		</ToggleHighlightContext.Provider>
		</ToggleVariantContext.Provider>
		</ToggleSizeContext.Provider>
		</ToggleAppearanceContext.Provider>
	)
}
ToggleGroup.displayName = "ToggleGroup"
