import type { ComponentPropsWithRef, ReactNode } from "react"
import { cn } from "../../lib/cn"

export interface PlayerBarProps extends Omit<ComponentPropsWithRef<"section">, "title" | "children" | "aria-label"> {
	/** What is playing. Without it the bar shows `emptyLabel`. A link to the album keeps it one click away. */
	title?: ReactNode
	/** Who made it. */
	subtitle?: ReactNode
	/** The cover, filling a square the bar sizes: a MediaImage. */
	artwork?: ReactNode
	/** One control for the thing itself, beside its name: save, usually a LikeButton. */
	action?: ReactNode
	/** Usually a PlayerTransport. */
	transport?: ReactNode
	/** Usually a MediaScrubber. In the compact form it becomes a line along the bar's top edge. */
	scrubber?: ReactNode
	/** Queue, volume, expand. Keep to two or three: they stay in the compact form (VolumeControl shrinks itself). */
	trailing?: ReactNode
	/** The landmark's name. @default "Player" */
	label?: string
	/** Shown in place of a title when nothing is loaded. @default "Nothing playing" */
	emptyLabel?: ReactNode
}

/**
 * PlayerBar: what is playing and the controls for it, along the bottom of an
 * app. A layout with four places; the parts in them and the playback are yours.
 *
 *   <AppShell dock={
 *     <PlayerBar title="Low tide" subtitle="Juno Avery" artwork={<MediaImage src={cover} seed="Low tide" />}
 *       transport={<PlayerTransport playing={playing} onPlayingChange={setPlaying} onNext={next} onPrevious={previous} />}
 *       scrubber={<MediaScrubber position={position} duration={duration} onSeek={seek} />}
 *       trailing={<VolumeControl value={volume} onValueChange={setVolume} />} />
 *   }>
 *
 * It answers to its own width, not the window's, so it fits beside a queue or
 * in a small window. Under 48rem it is one row: the times go, the scrubber runs
 * along the top edge, and PlayerTransport and VolumeControl drop what a narrow
 * player can do without.
 */
export function PlayerBar({
	title,
	subtitle,
	artwork,
	action,
	transport,
	scrubber,
	trailing,
	label = "Player",
	emptyLabel = "Nothing playing",
	className,
	...props
}: PlayerBarProps) {
	const empty = title == null
	return (
		<section
			data-slot="player-bar"
			aria-label={label}
			className={cn("@container/player relative w-full border-t border-border bg-background text-foreground", className)}
			{...props}
		>
			<div
				className={cn(
					"grid min-h-16 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 px-3 py-2",
					// Equal sides, so the transport is centred on the bar whatever the
					// title or the trailing controls measure.
					"@3xl/player:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] @3xl/player:gap-6 @3xl/player:px-4",
				)}
			>
				<div data-slot="player-bar-now" className="flex min-w-0 items-center gap-3">
					{artwork != null ? (
						<div className="size-10 shrink-0 overflow-hidden rounded-sm @3xl/player:size-14">{artwork}</div>
					) : null}
					<div className="min-w-0">
						<p
							title={typeof title === "string" ? title : undefined}
							className={cn("truncate text-title-sm", empty && "text-muted-foreground")}
						>
							{empty ? emptyLabel : title}
						</p>
						{!empty && subtitle != null ? (
							<p
								title={typeof subtitle === "string" ? subtitle : undefined}
								className="truncate text-body-sm text-muted-foreground"
							>
								{subtitle}
							</p>
						) : null}
					</div>
					{action != null ? <div className="flex shrink-0 @max-md/player:hidden">{action}</div> : null}
				</div>
				<div className="contents @3xl/player:flex @3xl/player:min-w-0 @3xl/player:flex-col @3xl/player:items-center">
					<div data-slot="player-bar-transport" className="flex items-center justify-center">
						{transport}
					</div>
					{scrubber != null ? (
						<div
							data-slot="player-bar-scrubber"
							className={cn(
								"absolute inset-x-0 top-0 z-1 -translate-y-1/2",
								"@max-3xl/player:[&_[data-slot=media-scrubber-time]]:hidden",
								"@max-3xl/player:[&_[data-slot=media-scrubber-thumb]:not(:hover,[data-dragging],:has(:focus-visible))]:opacity-0",
								"@3xl/player:static @3xl/player:w-full @3xl/player:max-w-2xl @3xl/player:translate-y-0",
							)}
						>
							{scrubber}
						</div>
					) : null}
				</div>
				<div data-slot="player-bar-trailing" className="flex items-center justify-end gap-1">
					{trailing}
				</div>
			</div>
		</section>
	)
}
PlayerBar.displayName = "PlayerBar"
