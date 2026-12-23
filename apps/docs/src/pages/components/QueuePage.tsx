import { MediaImage, Queue, QueueItem, queueMeta, TrackRow } from "@sableui/react"
import { useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"
import { summarise, TRACKS, useFakePlayer } from "../previews/media-fixtures"

function PlayQueue() {
	const player = useFakePlayer()
	const [next, setNext] = useState(TRACKS.slice(1))
	const { track } = player
	return (
		<Queue
			className="h-112 w-full max-w-sm"
			current={
				<TrackRow
					id={track.id}
					artwork={<MediaImage seed={track.album} />}
					title={track.title}
					subtitle={track.artist}
					duration={track.duration}
					current
					playing={player.playing}
					onPlay={() => player.setPlaying(!player.playing)}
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
					artwork={<MediaImage seed={item.album} />}
					title={item.title}
					subtitle={item.artist}
					duration={item.duration}
					onPlay={() => {
						player.play(item.id)
						setNext((list) => list.slice(list.findIndex((other) => other.id === item.id) + 1))
					}}
					onRemove={() => setNext((list) => list.filter((other) => other.id !== item.id))}
				/>
			))}
		</Queue>
	)
}

export function QueuePage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Queue" lede={ledeFor(queueMeta)} />

			<Section
				title="A play queue"
				description="Drag an item, or focus one and press Space, then the arrow keys. Its menu makes the same moves, and Delete removes it."
			>
				<Example
					code={`<Queue
	className="h-112"
	current={
		<TrackRow id={now.id} artwork={cover} title={now.title} subtitle={now.artist} duration={now.duration}
			current playing={playing} onPlay={toggle} />
	}
	summary="7 songs, 26 min"
	onMove={({ id, index }) =>
		setNext((list) => {
			const item = list.find((entry) => entry.id === id)
			return list.filter((entry) => entry.id !== id).toSpliced(index, 0, item)
		})
	}
	onClear={() => setNext([])}
>
	{next.map((item) => (
		<QueueItem key={item.id} id={item.id} artwork={<MediaImage src={item.cover} seed={item.album} />}
			title={item.title} subtitle={item.artist} duration={item.duration}
			onPlay={() => skipTo(item.id)} onRemove={() => remove(item.id)} />
	))}
</Queue>`}
				>
					<PlayQueue />
				</Example>
			</Section>

			<MetaFooter meta={queueMeta} />
		</>
	)
}
