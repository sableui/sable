"use client"

import {
	Children,
	type ComponentPropsWithRef,
	type CSSProperties,
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useState,
} from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { useTypeTier } from "../../lib/density"
import { Burst } from "../../motion/Burst"
import { type MotionLevel, motionAttribute } from "../../motion/MotionProvider"
import { AvatarGroup } from "../avatar/avatar"
import { NumberTicker } from "../number-ticker/number-ticker"
import { Pill } from "../pill/pill"
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover"
import { DEFAULT_REACTIONS, type Reaction, ReactionPicker } from "../reaction-picker/reaction-picker"
import {
	bubbleTailVariants,
	bubbleReactionVariants,
	bubbleReactionsVariants,
	bubbleVariants,
} from "./bubble.variants"

export interface BubbleProps extends ComponentPropsWithRef<"div"> {
	/**
	 * Surface treatment. `muted` for the other party, `primary` for the reader's
	 * own messages, `tint` for the reader's own in a light thread (a wash of the
	 * brand colour), `outline` for a quieter own-side, `plain` for long-form
	 * assistant output that should not sit in a box.
	 * @default "muted"
	 */
	variant?: "muted" | "primary" | "tint" | "outline" | "plain"
	/**
	 * Which side of the conversation the bubble is on — puts the tail on
	 * the speaker's side. Match it to the enclosing `<Message align>`.
	 * @default "start"
	 */
	align?: "start" | "end"
	/** Draw the speaker-side tail. Turn it off for a run of grouped messages. @default true */
	tail?: boolean
}

/**
 * Bubble — the surface a message's content sits on.
 *
 * Deliberately separate from `<Message>`: the row's layout and the content's
 * surface change independently. An assistant's markdown answer wants
 * `variant="plain"` in exactly the same row a one-line reply wants a tinted
 * bubble, and a tool-call card wants no bubble at all.
 *
 *   <Message align="end">
 *     <Bubble variant="primary" align="end">Shipping it now.</Bubble>
 *   </Message>
 *
 * With reactions:
 *
 *   <Message>
 *     <Bubble>Shipping it now.</Bubble>
 *     <BubbleReactions>
 *       <BubbleReaction emoji="🎉" label="Party" count={3} active onClick={() => toggle("🎉")} />
 *       <BubbleReaction emoji="👀" label="Eyes" count={1} onClick={() => toggle("👀")} />
 *       <BubbleReactionAdd selected={mine} onSelect={toggle} />
 *     </BubbleReactions>
 *   </Message>
 *
 * Or inside the bubble, as a chat app carries them: put the row after the
 * text, as the bubble's last child. The reactions become soft chips, and
 * `avatars` shows who reacted until there are too many to show:
 *
 *   <Bubble>
 *     Shipping it now.
 *     <BubbleReactions>
 *       <BubbleReaction emoji="🎉" label="Party" count={2} avatars={faces} onClick={…} />
 *     </BubbleReactions>
 *   </Bubble>
 *
 * Two judgment calls worth inheriting: the bubble is capped at a readable
 * measure (~42rem) so a wide window does not produce 140-character lines, and
 * the tail is a small ear off a squared top corner, the same 5px in every
 * theme's radius language, so the speaker's side always reads.
 */
/*
 * The surface of the bubble a reaction row sits inside, or null when the row
 * hangs under the bubble instead. Inside, the reactions are soft chips off
 * that surface; under, they stay quiet.
 */
const BubbleSurface = createContext<NonNullable<BubbleProps["variant"]> | null>(null)

export function Bubble({
	variant = "muted",
	align = "start",
	tail = true,
	className,
	children,
	...props
}: BubbleProps) {
	const tier = useTypeTier()
	return (
		<div
			data-align={align}
			// `tier.prose` after the variants, so cn()'s paired-typography group
			// swaps the page-register size out rather than stacking a second one
			// on top of it. A transcript inside a compact Workspace has to speak
			// the tool's register — see lib/density.tsx → Registers.
			className={cn(bubbleVariants({ variant, align, tail }), tier.prose, className)}
			{...props}
		>
			<BubbleSurface.Provider value={variant ?? "muted"}>{children}</BubbleSurface.Provider>
			{tail && variant !== "plain" ? <BubbleTail variant={variant ?? "muted"} align={align ?? "start"} /> : null}
		</div>
	)
}

/*
 * The tail, in a 6×9.5px box whose x = 1 is the bubble's outer edge (x 0–1 tucks
 * under the bubble, so no anti-aliased seam shows where they meet): it sticks out
 * 5px and drops 7px down the bubble's side. Two shapes: rounded, a 1.6px-softened
 * tip and a 2.5px fillet where the diagonal meets the
 * bubble's side so the tail grows out of it rather than sitting on it; and sharp,
 * a plain triangle for a square theme. `sign(--radius-sm)` picks one (1 when the
 * theme rounds anything, 0 when it is square), so no preset needs its own rule.
 * Outline strokes the same outline inset by half a pixel, so its 1px edge lands
 * exactly on the bubble's border and continues it.
 */
const TAIL = {
	roundFill: "M0 0H4.4Q6 0 5.07 1.3L2.45 4.97Q1 7 1 9.5H0Z",
	sharpFill: "M0 0H6L1 7V9.5H0Z",
	roundEdge: "M0 .5H3.43Q5.03 .5 4.1 1.8L1.95 4.81Q.5 6.84 .5 9.34V9.5",
	sharpEdge: "M0 .5H5.03L.5 6.84V9.5",
}
const ROUND = "[opacity:sign(var(--radius-sm))]"
const SHARP = "[opacity:calc(1-sign(var(--radius-sm)))]"
const TAIL_FILL = { muted: "fill-muted", primary: "fill-primary", tint: "fill-(--bubble-tint)", outline: "fill-card" } as const

function BubbleTail({ variant, align }: { variant: "muted" | "primary" | "tint" | "outline"; align: "start" | "end" }) {
	const outline = variant === "outline"
	return (
		<svg
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 6 9.5"
			className={bubbleTailVariants({ surface: outline ? "outline" : "solid", align })}
		>
			<path d={TAIL.roundFill} className={cn(TAIL_FILL[variant], ROUND)} />
			<path d={TAIL.sharpFill} className={cn(TAIL_FILL[variant], SHARP)} />
			{outline ? (
				<>
					<path d={TAIL.roundEdge} className={cn("fill-none stroke-border", ROUND)} strokeWidth={1} />
					<path d={TAIL.sharpEdge} className={cn("fill-none stroke-border", SHARP)} strokeWidth={1} />
				</>
			) : null}
		</svg>
	)
}
Bubble.displayName = "Bubble"

/*
 * Whether the reaction row has finished its first render. A pill that mounts
 * after that is one the reader just added (or someone else did, live), so it
 * may celebrate on arrival; the pills a page loads with must stay still.
 */
const ReactionRowLive = createContext(false)

export interface BubbleReactionsProps extends ComponentPropsWithRef<"div"> {
	/** Match the enclosing `<Bubble align>` so the row hangs off the right edge. @default "start" */
	align?: "start" | "end"
}

/**
 * The row of reaction pills belonging to one bubble. Render it for every
 * message, even one with no reactions yet: it hides itself while empty, and
 * staying mounted is how it knows the first reaction someone adds is new
 * (and so celebrates) rather than one the page loaded with.
 */
export function BubbleReactions({
	align = "start",
	className,
	children,
	...props
}: BubbleReactionsProps) {
	const [live, setLive] = useState(false)
	useEffect(() => setLive(true), [])
	const inside = useContext(BubbleSurface) !== null
	return (
		<ReactionRowLive.Provider value={live}>
			<div
				hidden={Children.toArray(children).length === 0 || undefined}
				// Inside a bubble the row follows the text, on the text's own edge.
				className={cn(bubbleReactionsVariants({ align: inside ? "start" : align }), inside && "mt-2", className)}
				{...props}
			>
				{children}
			</div>
		</ReactionRowLive.Provider>
	)
}
BubbleReactions.displayName = "BubbleReactions"

/** Past this many people a reaction shows its count, not their faces. */
const MAX_FACES = 3

export interface BubbleReactionProps
	extends Omit<ComponentPropsWithRef<"button">, "children"> {
	/** The reaction glyph. Rendered as text, so any emoji works with no icon mapping. */
	emoji: ReactNode
	/**
	 * What the emoji means, for the accessible name ("Party, 3"). An emoji's own
	 * spoken name varies by platform; without a label the pill is named by its
	 * count alone.
	 */
	label?: string
	/** How many people reacted this way. Hidden at 1 — the pill already says "one". */
	count?: number
	/** The reader reacted this way. Drives `aria-pressed`, not just the styling. */
	active?: boolean
	/**
	 * The people who reacted this way, as Avatars. With up to three of them the
	 * pill shows their faces in place of the count: in a small group, who
	 * reacted is the news. Past three it goes back to the count. `count`
	 * defaults to the number of avatars.
	 */
	avatars?: ReactNode
	/**
	 * How much motion this component uses: `full` (default) inherits the app's
	 * policy, `subtle` keeps the tint and the count changing and drops the
	 * bloom and the spray of emoji, `off` stills it. It can only turn motion down.
	 */
	motion?: MotionLevel
}

/**
 * One reaction pill — a toggle, not a label. It reports `aria-pressed` because
 * "did I react to this" is state a screen-reader user needs before deciding
 * whether pressing it adds or removes their reaction.
 *
 * When it becomes the reader's own — pressed on, or added from a picker — the
 * emoji blooms and a spray of copies of it bursts out, the way a chat app
 * answers a reaction, and the count rolls. Pressing it off is quiet. A pill
 * the page loads with never plays.
 */
export function BubbleReaction({
	emoji,
	label,
	count: countProp,
	active = false,
	avatars,
	motion,
	className,
	...props
}: BubbleReactionProps) {
	const surface = useContext(BubbleSurface)
	const faceCount = Children.toArray(avatars).length
	const count = countProp ?? (faceCount || undefined)
	const faces = faceCount > 0 && (count ?? 0) <= MAX_FACES
	// The pill's own height already reads the density ladder; its label has to
	// follow, or a 24px pill in a compact scope carries page-register type.
	const tier = useTypeTier()
	// Each time it turns on is one shot: it keys the emoji (remounting replays
	// the bloom) and fires the burst. A pill that mounts into a live row
	// already on was just added, so it starts with a shot of its own.
	const live = useContext(ReactionRowLive)
	const [arrived] = useState(() => live && active)
	const [shots, setShots] = useState(arrived ? 1 : 0)
	const [wasActive, setWasActive] = useState(active)
	if (active !== wasActive) {
		setWasActive(active)
		if (active) setShots((n) => n + 1)
	}
	const total = count !== undefined && count > 1 ? count : undefined
	const named = label === undefined ? undefined : total === undefined ? label : `${label}, ${total}`
	// Faces stand in for the count, so only one of the two is drawn.
	const shown = faces ? undefined : total
	return (
		// Ghost, not outline: a row of hairline capsules under a bubble outweighed
		// the two emoji in it. Like a LikeButton, the glyph and its count are the
		// control, and only the reader's own reaction is drawn as a chip.
		<Pill
			// Inside a bubble there is a surface to stand on, so the reaction is a
			// soft chip there (bubbleReactionVariants), tall enough for a face.
			appearance={surface ? "solid" : "ghost"}
			size={surface ? "md" : "sm"}
			selected={active}
			aria-label={named}
			data-motion={motionAttribute(motion)}
			className={cn(
				tier.secondary,
				"sable-pill-start [--pill-icon:--spacing(5)]",
				shown === undefined && "sable-pill-end",
				surface && bubbleReactionVariants({ surface, active }),
				className,
			)}
			{...props}
		>
			<span className="relative inline-flex size-(--pill-icon) items-center justify-center">
				<span
					key={shots}
					aria-hidden="true"
					// The spray leads; the emoji holds at nothing for a beat, then blooms.
					style={{ "--motion-bloom-delay": "60ms" } as CSSProperties}
					className={cn("inline-flex text-body-lg leading-none", active && shots > 0 && "motion-bloom")}
				>
					{emoji}
				</span>
				<Burst
					trigger={shots}
					playOnMount={arrived}
					particle={emoji}
					count={5}
					motion={motion}
					className="[--burst-size:4em]"
				/>
			</span>
			{faces ? (
				// Named by the pill's own label; the faces add nothing a count has not said.
				<AvatarGroup size="2xs" aria-hidden="true">
					{avatars}
				</AvatarGroup>
			) : null}
			{shown === undefined ? null : (
				<NumberTicker value={shown} motion={motion} className="sable-pill-label text-caption tabular-nums" />
			)}
		</Pill>
	)
}
BubbleReaction.displayName = "BubbleReaction"

export interface BubbleReactionAddProps
	extends Omit<ComponentPropsWithRef<"button">, "children" | "onSelect"> {
	/** The choices the picker offers. @default DEFAULT_REACTIONS */
	reactions?: readonly Reaction[]
	/** The emoji the reader has already reacted with, shown pressed in the picker. */
	selected?: readonly string[]
	/** Called with the emoji the reader chose; the picker closes. Toggle it in or out of `selected`. */
	onSelect?: (emoji: string) => void
	/** The accessible name. @default "Add reaction" */
	label?: string
	/** Passed to the picker: how much motion it uses. */
	motion?: MotionLevel
}

/**
 * The add-reaction pill at the end of a reaction row: a smiley that opens a
 * ReactionPicker above it. Choosing an emoji closes the picker and hands the
 * emoji to `onSelect`; add it to the row and the new pill celebrates as it
 * arrives.
 *
 *   <BubbleReactions>
 *     {pills}
 *     <BubbleReactionAdd selected={mine} onSelect={toggle} />
 *   </BubbleReactions>
 */
export function BubbleReactionAdd({
	reactions = DEFAULT_REACTIONS,
	selected,
	onSelect,
	label = "Add reaction",
	motion,
	className,
	...props
}: BubbleReactionAddProps) {
	const [open, setOpen] = useState(false)
	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				render={
					<Pill
						appearance="ghost"
						size="sm"
						aria-label={label}
						className={cn("[--pill-icon:--spacing(4)] text-muted-foreground", className)}
						{...props}
					/>
				}
			>
				<Icon name="emoji" className="size-4" />
			</PopoverTrigger>
			<PopoverContent side="top" align="start" sideOffset={6} className="w-auto rounded-full p-1">
				<ReactionPicker
					reactions={reactions}
					selected={selected}
					motion={motion}
					onSelect={(emoji) => {
						setOpen(false)
						onSelect?.(emoji)
					}}
				/>
			</PopoverContent>
		</Popover>
	)
}
BubbleReactionAdd.displayName = "BubbleReactionAdd"
