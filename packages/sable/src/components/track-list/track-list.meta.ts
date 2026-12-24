import type { ComponentMeta } from "../../lib/meta"

export const trackListMeta: ComponentMeta = {
	name: "TrackList",
	summary:
		"The tracks of an album, playlist or feed. Each number turns into a play button under the pointer and into moving bars while it plays, with a length, a save control and a menu.",
	status: "stable",
	keywords: [
		"track",
		"tracks",
		"track list",
		"tracklist",
		"playlist",
		"album",
		"songs",
		"song list",
		"episodes",
		"podcast",
		"music",
		"audio",
		"now playing",
		"player",
	],
	usage: {
		description:
			"Use TrackList for things that are played in order: an album, a playlist, a podcast's episodes, voice notes. It handles the play button, the current row, keyboard movement and selection. What plays is up to the app: rows report `onPlay`, and take `current` and `playing`.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Pass `current` to the loaded row and leave it there while paused, with `playing` from the player. `onPlay` on that row should pause or resume, as its button says.",
			},
			{
				guidance: "do",
				description:
					"Use `number` where the order means something (an album, a chart) and `artwork` where the covers differ (a playlist, a search). On an album the cover is already at the top of the page.",
			},
			{
				guidance: "do",
				description: "Name the menu for its track: an OverflowMenu with `label` \"Actions for Low tide\", at size icon-sm.",
			},
			{
				guidance: "dont",
				description: "Use it for records a person sorts and compares by column.",
				instead: ["DataTable"],
			},
			{
				guidance: "dont",
				description: "Use it for what plays next. That order is the person's to change.",
				instead: ["Queue"],
			},
			{
				guidance: "dont",
				description: "Use it for albums or playlists to choose from. Those are covers first.",
				instead: ["MediaTile"],
			},
		],
		anatomy: [
			{ name: "TrackList", required: true, description: "The grid. One Tab stop, however long." },
			{ name: "TrackRow", required: true, description: "One track: number or cover, title and subtitle, detail, save, length and menu." },
		],
	},
	related: { components: ["PlayerBar", "Queue", "PlayingIndicator", "MediaImage", "LikeButton", "OverflowMenu", "DataTable", "Entity"] },
	props: [
		{ name: "label", type: "string", description: 'Names the list: "Low tide, tracks". Required.' },
		{ name: "selectedKeys", type: "ReadonlySet<string>", description: "The selected rows, by TrackRow id." },
		{
			name: "onSelectedKeysChange",
			type: "(keys: Set<string>) => void",
			description:
				"Makes rows selectable: a click selects one, Ctrl or Command adds, Shift takes the range, Space toggles. Pair it with a bar of actions for them.",
		},
		{ name: "children", type: "ReactNode", description: "TrackRow elements, in order." },
		{ name: "...div props", type: 'ComponentPropsWithRef<"div">', description: "Remaining <div> attributes pass to the root." },
	],
	subcomponents: [
		{
			name: "TrackRow",
			type: "{ id: string; title: ReactNode; label?: string; subtitle?: ReactNode; number?: number; artwork?: ReactNode; detail?: ReactNode; duration?: number; current?: boolean; playing?: boolean; onPlay?: () => void; saved?: boolean; onSavedChange?: (saved: boolean) => void; menu?: ReactNode; playLabel?, pauseLabel?, saveLabel?: (title: string) => string } + <div> props",
			description:
				"One track. With artwork and no number, play sits on the cover. detail is a second column (the album) shown from 42rem. duration is in seconds. Pass label when title is not a string. Outside a TrackList it is a plain row, as a Queue's current item is.",
		},
	],
	tokensUsed: ["foreground", "muted-foreground", "primary-text", "accent", "accent-foreground", "overlay", "overlay-foreground", "ring"],
	motion: [
		{ slot: "arrival", recipe: "none", part: "Rows", why: "A list opened to be played from. Staggered rows would move under the first click." },
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Row and its controls",
			why: "The fill eases in under the pointer and the number gives way to play, which says the row can be played before it is pressed.",
		},
		{
			slot: "transition",
			recipe: "motion-icon-swap",
			part: "Play button",
			why: "Play turns into pause in place on the row that was pressed, so the button is seen to have worked before any sound arrives.",
		},
		{
			slot: "activity",
			recipe: "motion-equalizer",
			part: "PlayingIndicator",
			why: "The moving bars find the playing row in a long list at a glance.",
		},
	],
	a11y: [
		"A grid with one Tab stop: the current row, or the first. Up, Down, Home and End move between rows; Right and Left move through a row's controls, and Tab reaches them too.",
		"Enter plays the row, as a double-click does. Space plays too, or toggles selection when rows are selectable; Shift with Up or Down extends it.",
		"The loaded row has aria-current, and selected rows aria-selected. The bars and the colour repeat it for the eye.",
		"On a touch screen a tap plays, and the save control and menu are always shown.",
		"The play button is named for its track (\"Play Low tide\") and changes to Pause on the playing row.",
	],
	examples: [
		{
			label: "An album",
			code: `<TrackList label="Low tide, tracks">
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
				<OverflowMenu size="icon-sm" label={"Actions for " + track.title}>
					<MenuItem>Play next</MenuItem>
					<MenuItem>Add to playlist</MenuItem>
				</OverflowMenu>
			}
		/>
	))}
</TrackList>`,
		},
		{
			label: "A playlist with covers and selection",
			code: `<TrackList label="Morning playlist" selectedKeys={selected} onSelectedKeysChange={setSelected}>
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
</TrackList>`,
		},
	],
}
