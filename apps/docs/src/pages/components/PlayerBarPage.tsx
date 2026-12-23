import {
	Button,
	Grid,
	Icon,
	LikeButton,
	MediaImage,
	MediaScrubber,
	PlayerBar,
	playerBarMeta,
	type PlayerRepeat,
	PlayerTransport,
	VolumeControl,
} from "@sableui/react"
import { useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"
import { PreviewCard } from "../../components/PreviewCard"
import { useFakePlayer } from "../previews/media-fixtures"

function Player({ label }: { label: string }) {
	const player = useFakePlayer()
	const [saved, setSaved] = useState(false)
	const [shuffle, setShuffle] = useState(false)
	const [repeat, setRepeat] = useState<PlayerRepeat>("off")
	return (
		<PlayerBar
			label={label}
			title={player.track.title}
			subtitle={player.track.artist}
			artwork={<MediaImage seed={player.track.album} />}
			action={<LikeButton label="Save track" pressed={saved} onPressedChange={setSaved} />}
			transport={
				<PlayerTransport
					playing={player.playing}
					onPlayingChange={player.setPlaying}
					onPrevious={() => player.skip(-1)}
					onNext={() => player.skip(1)}
					shuffle={shuffle}
					onShuffleChange={setShuffle}
					repeat={repeat}
					onRepeatChange={setRepeat}
				/>
			}
			scrubber={<MediaScrubber position={player.position} duration={player.track.duration} onSeek={player.setPosition} />}
			trailing={
				<>
					<Button variant="ghost" size="icon-sm" aria-label="Queue">
						<Icon name="queue" />
					</Button>
					<VolumeControl defaultValue={0.7} />
				</>
			}
		/>
	)
}

const CODE = `<PlayerBar
	title={track.title}
	subtitle={track.artist}
	artwork={<MediaImage src={track.cover} seed={track.album} />}
	action={<LikeButton label="Save track" pressed={saved} onPressedChange={setSaved} />}
	transport={
		<PlayerTransport
			playing={playing}
			onPlayingChange={setPlaying}
			onPrevious={previous}
			onNext={next}
			shuffle={shuffle}
			onShuffleChange={setShuffle}
			repeat={repeat}
			onRepeatChange={setRepeat}
		/>
	}
	scrubber={<MediaScrubber position={position} duration={track.duration} onSeek={seek} />}
	trailing={
		<>
			<Button variant="ghost" size="icon-sm" aria-label="Queue"><Icon name="queue" /></Button>
			<VolumeControl value={volume} onValueChange={setVolume} />
		</>
	}
/>`

export function PlayerBarPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Player Bar" lede={ledeFor(playerBarMeta)} />

			<Section title="In an app" description="In AppShell's dock, with a track list on the page and the queue docked beside it.">
				<Grid cols={{ base: 1, sm: 2 }} gap={[5, 3]}>
					<PreviewCard href="/preview/media-app" title="A small music app" caption="Open it full size, then narrow the window" />
				</Grid>
			</Section>

			<Section
				title="By its own width"
				description="The same bar three times. It answers to the space it is given, not to the window: below 48rem it is one row with the scrubber along its top edge."
			>
				<Example code={CODE}>
					<div className="flex w-full flex-col items-start gap-10">
						<div className="w-full overflow-x-auto scrollbar-hidden">
							<div className="min-w-3xl">
								<Player label="Player, full width" />
							</div>
						</div>
						<div className="w-full max-w-lg">
							<Player label="Player, medium" />
						</div>
						<div className="w-full max-w-80">
							<Player label="Player, narrow" />
						</div>
					</div>
				</Example>
			</Section>

			<Section title="Transport and volume" description="Both work outside the bar, with everything shown.">
				<Example
					code={`<PlayerTransport playing={playing} onPlayingChange={setPlaying} onPrevious={back} onNext={forward} loading={buffering} />
<VolumeControl defaultValue={0.4} />`}
				>
					<div className="flex flex-wrap items-center gap-8">
						<PlayerTransport playing={false} onPrevious={() => {}} onNext={() => {}} />
						<PlayerTransport playing loading onPrevious={() => {}} onNext={() => {}} />
						<VolumeControl defaultValue={0.4} />
					</div>
				</Example>
			</Section>

			<MetaFooter meta={playerBarMeta} />
		</>
	)
}
