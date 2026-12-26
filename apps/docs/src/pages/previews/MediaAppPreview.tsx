import {
	AppHeader,
	AppShell,
	AppShellAside,
	BottomNav,
	BottomNavItem,
	Button,
	Icon,
	LikeButton,
	MediaImage,
	MediaScrubber,
	MenuItem,
	OverflowMenu,
	Page,
	PageHeader,
	PlayerBar,
	type PlayerRepeat,
	PlayerTransport,
	Queue,
	QueueItem,
	Sidebar,
	SidebarItem,
	SidebarNav,
	TrackList,
	TrackRow,
	VolumeControl,
} from "@sableui/react"
import { useState } from "react"
import { summarise, TRACKS, useFakePlayer } from "./media-fixtures"

/**
 * A small music app at full size, served at `/preview/media-app`: a track list,
 * the player in AppShell's dock, and the queue in its aside.
 */
export function MediaAppPreview() {
	const player = useFakePlayer()
	const [next, setNext] = useState(TRACKS.slice(1))
	const [saved, setSaved] = useState(new Set(["t1", "t5"]))
	// Open where it docks; on a small screen it would cover the page as a sheet.
	const [queueOpen, setQueueOpen] = useState(() => window.matchMedia("(width >= 80rem)").matches)
	const [shuffle, setShuffle] = useState(false)
	const [repeat, setRepeat] = useState<PlayerRepeat>("off")
	const { track, playing } = player
	const save = (id: string, on: boolean) =>
		setSaved((was) => new Set(on ? [...was, id] : [...was].filter((item) => item !== id)))
	const cover = (album: string) => <MediaImage seed={album} />

	return (
		<AppShell
			header={<AppHeader title="Tidewater" />}
			sidebar={
				<Sidebar>
					<SidebarNav>
						<SidebarItem icon={<Icon name="home" />} label="Listen now" />
						<SidebarItem icon={<Icon name="music" />} label="Songs" active />
					</SidebarNav>
				</Sidebar>
			}
			aside={
				<AppShellAside open={queueOpen} onOpenChange={setQueueOpen} title="Queue">
					<Queue
						className="min-h-0 flex-1"
						current={
							<TrackRow
								id={track.id}
								artwork={cover(track.album)}
								title={track.title}
								subtitle={track.artist}
								duration={track.duration}
								current
								playing={playing}
								onPlay={() => player.setPlaying(!playing)}
							/>
						}
						summary={summarise(next)}
						onMove={({ id, index }) =>
							setNext((list) => {
								const rest = list.filter((item) => item.id !== id)
								const moved = list.filter((item) => item.id === id)
								return [...rest.slice(0, index), ...moved, ...rest.slice(index)]
							})
						}
						onClear={() => setNext([])}
					>
						{next.map((item) => (
							<QueueItem
								key={item.id}
								id={item.id}
								artwork={cover(item.album)}
								title={item.title}
								subtitle={item.artist}
								duration={item.duration}
								onPlay={() => player.play(item.id)}
								onRemove={() => setNext((list) => list.filter((other) => other.id !== item.id))}
							/>
						))}
					</Queue>
				</AppShellAside>
			}
			bottomNav={
				<BottomNav aria-label="Primary">
					<BottomNavItem icon={<Icon name="home" />} label="Listen now" showLabel render={<a href="#main-content" />} />
					<BottomNavItem icon={<Icon name="music" />} label="Songs" showLabel active render={<a href="#main-content" />} />
				</BottomNav>
			}
			dock={
				<PlayerBar
					title={track.title}
					subtitle={track.artist}
					artwork={cover(track.album)}
					action={
						<LikeButton label="Save track" pressed={saved.has(track.id)} onPressedChange={(on) => save(track.id, on)} />
					}
					transport={
						<PlayerTransport
							playing={playing}
							onPlayingChange={player.setPlaying}
							onPrevious={() => player.skip(-1)}
							onNext={() => player.skip(1)}
							shuffle={shuffle}
							onShuffleChange={setShuffle}
							repeat={repeat}
							onRepeatChange={setRepeat}
						/>
					}
					scrubber={
						<MediaScrubber
							position={player.position}
							duration={track.duration}
							buffered={Math.min(track.duration, player.position + 60)}
							onSeek={player.setPosition}
						/>
					}
					trailing={
						<>
							<Button
								variant={queueOpen ? "secondary" : "ghost"}
								size="icon-sm"
								aria-label="Queue"
								aria-expanded={queueOpen}
								onClick={() => setQueueOpen(!queueOpen)}
							>
								<Icon name="queue" />
							</Button>
							<VolumeControl defaultValue={0.7} />
						</>
					}
				/>
			}
		>
			<Page max="wide" gap={4} className="py-6">
				<PageHeader title="Songs" />
				<TrackList label="Songs">
					{TRACKS.map((item, index) => (
						<TrackRow
							key={item.id}
							id={item.id}
							number={index + 1}
							artwork={cover(item.album)}
							title={item.title}
							subtitle={item.artist}
							detail={item.album}
							duration={item.duration}
							current={item.id === track.id}
							playing={playing}
							onPlay={() => player.play(item.id)}
							saved={saved.has(item.id)}
							onSavedChange={(on) => save(item.id, on)}
							menu={
								<OverflowMenu size="icon-sm" label={`Actions for ${item.title}`}>
									<MenuItem>Go to album</MenuItem>
									<MenuItem>Add to playlist</MenuItem>
								</OverflowMenu>
							}
						/>
					))}
				</TrackList>
			</Page>
		</AppShell>
	)
}
