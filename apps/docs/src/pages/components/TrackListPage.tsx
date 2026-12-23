import { MediaImage, MenuItem, OverflowMenu, TrackList, trackListMeta, TrackRow } from "@sableui/react"
import { useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"
import { TRACKS, useFakePlayer } from "../previews/media-fixtures"

function Album() {
	const player = useFakePlayer("t2")
	const [saved, setSaved] = useState(new Set(["t1"]))
	return (
		<TrackList label="Album tracks" className="w-full">
			{TRACKS.slice(0, 5).map((track, index) => (
				<TrackRow
					key={track.id}
					id={track.id}
					number={index + 1}
					title={track.title}
					subtitle={track.artist}
					duration={track.duration}
					current={track.id === player.track.id}
					playing={player.playing}
					onPlay={() => player.play(track.id)}
					saved={saved.has(track.id)}
					onSavedChange={(on) =>
						setSaved((was) => new Set(on ? [...was, track.id] : [...was].filter((id) => id !== track.id)))
					}
					menu={
						<OverflowMenu size="icon-sm" label={`Actions for ${track.title}`}>
							<MenuItem>Play next</MenuItem>
							<MenuItem>Add to playlist</MenuItem>
						</OverflowMenu>
					}
				/>
			))}
		</TrackList>
	)
}

function Playlist() {
	const player = useFakePlayer("t5")
	const [selected, setSelected] = useState(new Set(["t3"]))
	return (
		<TrackList label="Playlist tracks" className="w-full" selectedKeys={selected} onSelectedKeysChange={setSelected}>
			{TRACKS.slice(2, 7).map((track) => (
				<TrackRow
					key={track.id}
					id={track.id}
					artwork={<MediaImage seed={track.album} />}
					title={track.title}
					subtitle={track.artist}
					detail={track.album}
					duration={track.duration}
					current={track.id === player.track.id}
					playing={player.playing}
					onPlay={() => player.play(track.id)}
				/>
			))}
		</TrackList>
	)
}

export function TrackListPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Track List" lede={ledeFor(trackListMeta)} />

			<Section
				title="An album"
				description="Point at a number to play. Tab reaches the list once; Up and Down move, Enter plays, Right goes to a row's controls."
			>
				<Example
					code={`<TrackList label="Album tracks">
	{tracks.map((track, index) => (
		<TrackRow
			key={track.id}
			id={track.id}
			number={index + 1}
			title={track.title}
			subtitle={track.artist}
			duration={track.duration}
			current={track.id === currentId}
			playing={playing}
			onPlay={() => toggle(track.id)}
			saved={saved.has(track.id)}
			onSavedChange={(on) => save(track.id, on)}
			menu={
				<OverflowMenu size="icon-sm" label={\`Actions for \${track.title}\`}>
					<MenuItem>Play next</MenuItem>
					<MenuItem>Add to playlist</MenuItem>
				</OverflowMenu>
			}
		/>
	))}
</TrackList>`}
				>
					<Album />
				</Example>
			</Section>

			<Section
				title="A playlist, with selection"
				description="Covers in place of numbers, and play on the cover. A click selects, Ctrl or Command adds, Shift takes the range; a double-click or Enter plays."
			>
				<Example
					code={`<TrackList label="Playlist tracks" selectedKeys={selected} onSelectedKeysChange={setSelected}>
	{tracks.map((track) => (
		<TrackRow
			key={track.id}
			id={track.id}
			artwork={<MediaImage src={track.cover} seed={track.album} />}
			title={track.title}
			subtitle={track.artist}
			detail={track.album}
			duration={track.duration}
			onPlay={() => play(track.id)}
		/>
	))}
</TrackList>`}
				>
					<Playlist />
				</Example>
			</Section>

			<MetaFooter meta={trackListMeta} />
		</>
	)
}
