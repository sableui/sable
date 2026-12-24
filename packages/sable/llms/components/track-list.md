# TrackList

**Status:** stable

The tracks of an album, playlist or feed. Each number turns into a play button under the pointer and into moving bars while it plays, with a length, a save control and a menu.

**Keywords:** track, tracks, track list, tracklist, playlist, album, songs, song list, episodes, podcast, music, audio, now playing, player

## Usage

Use TrackList for things that are played in order: an album, a playlist, a podcast's episodes, voice notes. It handles the play button, the current row, keyboard movement and selection. What plays is up to the app: rows report `onPlay`, and take `current` and `playing`.

### Best practices

- Do: Pass `current` to the loaded row and leave it there while paused, with `playing` from the player. `onPlay` on that row should pause or resume, as its button says.
- Do: Use `number` where the order means something (an album, a chart) and `artwork` where the covers differ (a playlist, a search). On an album the cover is already at the top of the page.
- Do: Name the menu for its track: an OverflowMenu with `label` "Actions for Low tide", at size icon-sm.
- Don't: Use it for records a person sorts and compares by column. → use **DataTable**
- Don't: Use it for what plays next. That order is the person's to change. → use **Queue**
- Don't: Use it for albums or playlists to choose from. Those are covers first. → use **MediaTile**

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| TrackList | yes | The grid. One Tab stop, however long. |
| TrackRow | yes | One track: number or cover, title and subtitle, detail, save, length and menu. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| TrackRow | { id: string; title: ReactNode; label?: string; subtitle?: ReactNode; number?: number; artwork?: ReactNode; detail?: ReactNode; duration?: number; current?: boolean; playing?: boolean; onPlay?: () => void; saved?: boolean; onSavedChange?: (saved: boolean) => void; menu?: ReactNode; playLabel?, pauseLabel?, saveLabel?: (title: string) => string } + <div> props | One track. With artwork and no number, play sits on the cover. detail is a second column (the album) shown from 42rem. duration is in seconds. Pass label when title is not a string. Outside a TrackList it is a plain row, as a Queue's current item is. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | — | Names the list: "Low tide, tracks". Required. |
| selectedKeys | ReadonlySet<string> | — | The selected rows, by TrackRow id. |
| onSelectedKeysChange | (keys: Set<string>) => void | — | Makes rows selectable: a click selects one, Ctrl or Command adds, Shift takes the range, Space toggles. Pair it with a bar of actions for them. |
| children | ReactNode | — | TrackRow elements, in order. |
| ...div props | ComponentPropsWithRef<"div"> | — | Remaining <div> attributes pass to the root. |

## Tokens used

`foreground`, `muted-foreground`, `primary-text`, `accent`, `accent-foreground`, `overlay`, `overlay-foreground`, `ring`

## Motion

- **arrival** · Rows · _no motion_ — A list opened to be played from. Staggered rows would move under the first click.
- **response** · Row and its controls · `motion-interactive` — The fill eases in under the pointer and the number gives way to play, which says the row can be played before it is pressed.
- **transition** · Play button · `motion-icon-swap` — Play turns into pause in place on the row that was pressed, so the button is seen to have worked before any sound arrives.
- **activity** · PlayingIndicator · `motion-equalizer` — The moving bars find the playing row in a long list at a glance.

## Accessibility

- A grid with one Tab stop: the current row, or the first. Up, Down, Home and End move between rows; Right and Left move through a row's controls, and Tab reaches them too.
- Enter plays the row, as a double-click does. Space plays too, or toggles selection when rows are selectable; Shift with Up or Down extends it.
- The loaded row has aria-current, and selected rows aria-selected. The bars and the colour repeat it for the eye.
- On a touch screen a tap plays, and the save control and menu are always shown.
- The play button is named for its track ("Play Low tide") and changes to Pause on the playing row.

## Related

- Components: PlayerBar, Queue, PlayingIndicator, MediaImage, LikeButton, OverflowMenu, DataTable, Entity

## Examples

### An album

```tsx
import { MenuItem, OverflowMenu, TrackList, TrackRow } from "@sableui/react"

<TrackList label="Low tide, tracks">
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
</TrackList>
```

### A playlist with covers and selection

```tsx
import { MediaImage, TrackList, TrackRow } from "@sableui/react"

<TrackList label="Morning playlist" selectedKeys={selected} onSelectedKeysChange={setSelected}>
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
</TrackList>
```
